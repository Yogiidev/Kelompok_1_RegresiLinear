from typing import Annotated
from fastapi import APIRouter, Depends, Path, Query
from app.core.database import get_db
from app.core.exceptions import AppError
from app.models import PredictionHistory
from app.services.prediction_service import history
from app.schemas.common import Envelope
from app.schemas.prediction import HistoryFilters, HistoryResponse
from app.utils.response import paginated, serialize_record, success

router = APIRouter(tags=['7. Riwayat Prediksi'])


@router.get('/predictions/history', response_model=HistoryResponse,
            summary='Cari dan filter riwayat beserta ringkasan seluruh hasil filter',
            description='Riwayat global, terbaru dahulu. q mencari kode, merek, atau model. Waktu ISO 8601; tanpa offset dianggap UTC. Ringkasan tidak dibatasi pagination.')
def histories(filters: Annotated[HistoryFilters, Query()], page: int = Query(1, ge=1, le=1_000_000),
              limit: int = Query(20, ge=1, le=100), db=Depends(get_db)):
    records, count, summary = history(db, filters, page, limit)
    return paginated([serialize_record(row) for row in records], page, limit, count) | {'summary': summary}


@router.get('/predictions/history/{id}', response_model=Envelope[dict], summary='Detail snapshot prediksi dan versi model')
def detail(id: int = Path(ge=1), db=Depends(get_db)):
    record = db.get(PredictionHistory, id)
    if record is None:
        raise AppError(404, 'NOT_FOUND', 'Riwayat prediksi tidak ditemukan.')
    return success(serialize_record(record))
