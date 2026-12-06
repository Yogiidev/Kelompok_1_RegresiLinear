import logging
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import ValidationError
from sqlalchemy.exc import SQLAlchemyError
from starlette.exceptions import HTTPException

from app.core.config import get_settings
from app.core.exceptions import AppError
from app.routers import (analytics, benchmark, car_listing, comparison, dataset, integration,
                         model_performance, prediction, prediction_history, simulation)
from app.schemas.common import ErrorResponse
from app.services.ml_service import MLService

logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(name)s %(message)s')
logger = logging.getLogger('autovalue')


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.ml = MLService()
    app.state.ml.load()
    yield


app = FastAPI(
    title=f'{get_settings().app_name} API — Data Science', version='1.0.0', lifespan=lifespan,
    description='Kelompok 1 — Data Science. Estimasi harga penawaran mobil bekas dengan Multiple Linear Regression. Riwayat bersifat global. Harga dalam IDR.',
    responses={code: {'model': ErrorResponse, 'description': description} for code, description in [
        (400, 'Input tidak dapat menghasilkan estimasi layak'), (404, 'Resource tidak ditemukan'),
        (409, 'Konflik data'), (422, 'Input tidak valid'), (500, 'Kesalahan internal'), (503, 'Komponen belum siap')]},
)
origins = [origin.strip() for origin in get_settings().cors_origins.split(',') if origin.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False,
                   allow_methods=['GET', 'POST'], allow_headers=['Content-Type'])


@app.middleware('http')
async def log_request(request: Request, call_next):
    started = time.perf_counter()
    response = await call_next(request)
    logger.info('%s %s %s %.3fs', request.method, request.url.path,
                response.status_code, time.perf_counter() - started)
    return response


def error_response(code: int, message: str, error_code: str, details: list | None = None):
    return JSONResponse(status_code=code, content={'status': 'error', 'message': message,
                                                  'error': {'code': error_code, 'details': details or []}})


@app.exception_handler(AppError)
async def app_error(request: Request, exc: AppError):
    return error_response(exc.status_code, exc.message, exc.code, exc.details)


@app.exception_handler(RequestValidationError)
@app.exception_handler(ValidationError)
async def validation_error(request: Request, exc):
    details = [{'location': list(error['loc']), 'message': error['msg'], 'type': error['type']} for error in exc.errors()]
    return error_response(422, 'Input tidak valid.', 'VALIDATION_ERROR', details)


@app.exception_handler(HTTPException)
async def http_error(request: Request, exc: HTTPException):
    return error_response(exc.status_code, str(exc.detail), 'HTTP_ERROR')


@app.exception_handler(SQLAlchemyError)
async def database_error(request: Request, exc: SQLAlchemyError):
    logger.error('Operasi database gagal.', exc_info=exc)
    return error_response(503, 'Layanan database belum tersedia.', 'DATABASE_UNAVAILABLE')


@app.exception_handler(Exception)
async def unexpected_error(request: Request, exc: Exception):
    logger.error('Kesalahan internal.', exc_info=exc)
    return error_response(500, 'Terjadi kesalahan internal.', 'INTERNAL_ERROR')


for module in [prediction, benchmark, comparison, simulation, car_listing, analytics,
               prediction_history, dataset, model_performance, integration]:
    app.include_router(module.router)


if __name__ == '__main__':
    import uvicorn
    settings = get_settings()
    uvicorn.run('app.main:app', host=settings.app_host, port=settings.app_port)
