from typing import Annotated, Literal
from fastapi import APIRouter, Depends, Query
from app.core.database import get_db
from app.schemas.analytics import CarFilters, GroupField
from app.schemas.common import Envelope
from app.services import analytics_service as service
from app.utils.response import paginated, success

router = APIRouter(tags=['6. Analisis Harga Pasar'])


@router.get('/analytics/summary', response_model=Envelope[dict], summary='Statistik dan insight harga listing historis')
def summary(filters: Annotated[CarFilters, Query()], db=Depends(get_db)):
    return success(service.summary(db, filters))


@router.get('/analytics/distributions', response_model=Envelope[dict], summary='Histogram harga dan distribusi kategori',
            description='group_by memilih brand, model, production_year, transmission, atau location. Pagination hanya membatasi groups; histogram memakai seluruh hasil filter.')
def distributions(filters: Annotated[CarFilters, Query()], group_by: GroupField = 'brand',
                  bins: int = Query(20, ge=2, le=50), page: int = Query(1, ge=1, le=1_000_000),
                  limit: int = Query(20, ge=1, le=100), db=Depends(get_db)):
    rows, total = service.grouped(db, filters, group_by, page, limit)
    groups = paginated(rows, page, limit, total)
    return success({'group_by': group_by, 'groups': groups['data'], 'pagination': groups['pagination'],
                    'price_distribution': service.distribution(db, filters, bins),
                    'filters': filters.model_dump(exclude_none=True)})


@router.get('/analytics/relationships', response_model=Envelope[dict], summary='Scatter harga dan korelasi atribut numerik')
def relationships(filters: Annotated[CarFilters, Query()], x: Literal['mileage', 'production_year'] = 'mileage',
                  limit: int = Query(200, ge=1, le=500), db=Depends(get_db)):
    return success({'scatter': service.scatter(db, filters, limit) | {'x': x, 'y': 'price'},
                    'correlations': service.correlations(db, filters),
                    'filters': filters.model_dump(exclude_none=True), 'currency': 'IDR'})
