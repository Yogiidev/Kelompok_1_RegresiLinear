from fastapi import APIRouter, Depends, Request
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from app.core.config import get_settings
from app.core.database import get_engine
from app.core.exceptions import AppError
from app.schemas.common import Envelope
from app.schemas.metadata import FormMetadata
from app.schemas.prediction import CarInput
from app.services.ml_service import get_ml
from app.services.prediction_service import estimate
from app.utils.response import prediction_response, success

router = APIRouter(tags=['10. Integrasi dan Status Sistem'])


def database_ready() -> bool:
    try:
        with get_engine().connect() as connection:
            connection.execute(text('SELECT 1'))
        return True
    except (SQLAlchemyError, AppError):
        return False


@router.get('/metadata', response_model=Envelope[FormMetadata], summary='Kontrak lengkap form beserta kategori, kombinasi, dan contoh')
def metadata(ml=Depends(get_ml)):
    example = ml.metadata['example_input']
    return success({
        'features': ml.metadata['feature_metadata'],
        'optional_fields': [{'name': 'offered_price', 'data_type': 'number', 'required': False,
                             'used_by_model': False, 'unit': 'IDR', 'exclusive_minimum': 0,
                             'maximum': 1e15, 'description': 'Harga penawaran untuk dibandingkan setelah inference.'}],
        'brand_models': ml.metadata['brand_models'],
        'groups': {'identitas': ['brand', 'model', 'production_year', 'transmission', 'location'],
                   'pemakaian': ['mileage'],
                   'perlengkapan': [item['name'] for item in ml.metadata['feature_metadata']
                                   if item['name'] not in ['brand', 'model', 'production_year', 'transmission', 'location', 'mileage']]},
        'model_version': ml.metadata['version'], 'currency': 'IDR',
        'limits': {'batch': 50, 'comparison': 5, 'scenarios': 10, 'pagination': 100, 'benchmark': 20},
        'capabilities': {'listing_time': False, 'fuel_type': False, 'prediction_interval': False, 'benchmark': True},
        'examples': {'request': example, 'response': prediction_response(estimate(ml, CarInput.model_validate(example)))},
    })


@router.get('/health', response_model=Envelope[dict], summary='Status API, artefak model, dan koneksi MySQL')
def health(request: Request):
    checks = {'api': True, 'model': request.app.state.ml.pipeline is not None, 'database': database_ready()}
    if not all(checks.values()):
        raise AppError(503, 'SERVICE_DEGRADED', 'Sebagian komponen belum siap.', [checks])
    return success({'healthy': True, 'components': checks, 'name': get_settings().app_name,
                    'group': 'Kelompok 1', 'model_version': request.app.state.ml.metadata['version'],
                    'docs': '/docs', 'description': 'Estimasi harga penawaran mobil bekas historis di Indonesia.'})
