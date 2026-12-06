from typing import Annotated, Literal
from fastapi import APIRouter, Depends, Path, Query
from app.core.database import get_db
from app.core.exceptions import AppError
from app.models import CarListing
from app.services.car_service import list_cars
from app.schemas.analytics import CarFilters, SortField
from app.schemas.common import Envelope, Paginated
from app.utils.response import paginated, serialize_record, success

router = APIRouter(tags=['5. Eksplorasi Data Mobil'])


@router.get('/cars', response_model=Paginated, summary='Cari dan filter listing historis dengan sorting dan pagination')
def cars(filters: Annotated[CarFilters, Query()], page: int = Query(1, ge=1, le=1_000_000),
         limit: int = Query(20, ge=1, le=100), sort_by: SortField = 'id',
         sort_order: Literal['asc', 'desc'] = 'asc', db=Depends(get_db)):
    records, count = list_cars(db, filters, page, limit, sort_by, sort_order)
    return paginated([serialize_record(row) for row in records], page, limit, count)


@router.get('/cars/{id}', response_model=Envelope[dict], summary='Detail satu listing historis')
def detail(id: int = Path(ge=1), db=Depends(get_db)):
    record = db.get(CarListing, id)
    if record is None:
        raise AppError(404, 'NOT_FOUND', 'Listing tidak ditemukan.')
    return success(serialize_record(record))
