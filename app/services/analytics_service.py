import math
from sqlalchemy import func, select

from app.models import CarListing as Car
from app.services.car_service import conditions, median_price, price_distribution


def overview(session, filters) -> dict:
    clauses = conditions(filters)
    row = session.execute(select(
        func.count(Car.id).label('total_cars'), func.count(func.distinct(Car.brand)).label('brands'),
        func.count(func.distinct(Car.model)).label('models'), func.avg(Car.price).label('average_price'),
        func.min(Car.price).label('minimum_price'), func.max(Car.price).label('maximum_price'),
        func.avg(Car.mileage).label('average_mileage'), func.min(Car.production_year).label('year_min'),
        func.max(Car.production_year).label('year_max'),
        func.count(func.distinct(Car.location)).label('locations'),
    ).where(*clauses)).mappings().one()
    result = {key: float(value) if value is not None and key in [
        'average_price', 'minimum_price', 'maximum_price', 'average_mileage'] else value for key, value in row.items()}
    result['median_price'] = median_price(session, clauses, result['total_cars'])
    return result | {'currency': 'IDR', 'scope': 'Statistik harga listing historis',
                     'filters': filters.model_dump(exclude_none=True)}


def grouped(session, filters, column: str, page: int, limit: int):
    key = getattr(Car, column)
    query = select(key.label('category'), func.count().label('count'),
                   func.avg(Car.price).label('average_price'), func.min(Car.price).label('minimum_price'),
                   func.max(Car.price).label('maximum_price')).where(*conditions(filters)).group_by(key)
    total = session.scalar(select(func.count()).select_from(query.subquery()))
    rows = session.execute(query.order_by(func.count().desc(), key).offset((page-1)*limit).limit(limit)).mappings()
    return [{name: float(value) if name.endswith('_price') else value for name, value in row.items()} for row in rows], total


def distribution(session, filters, bins: int = 20) -> dict:
    return price_distribution(session, conditions(filters), bins)


def scatter(session, filters, limit: int) -> dict:
    rows = session.execute(select(Car.id, Car.mileage, Car.price, Car.production_year)
                            .where(*conditions(filters)).order_by(Car.source_record_hash).limit(limit)).mappings()
    return {'points': [dict(row) | {'price': float(row['price'])} for row in rows],
            'sample_limit': limit, 'sampling': 'Deterministic SHA-256 order, maksimum 500 listing.'}


def correlations(session, filters) -> dict:
    columns = ['production_year', 'mileage', 'price']
    matrix = []
    for first in columns:
        line = []
        for second in columns:
            x, y = getattr(Car, first), getattr(Car, second)
            n, sx, sy, sxx, syy, sxy = session.execute(select(
                func.count(), func.sum(x), func.sum(y), func.sum(x*x), func.sum(y*y), func.sum(x*y)
            ).where(*conditions(filters))).one()
            coefficient = None
            if n >= 2:
                sx, sy, sxx, syy, sxy = map(float, [sx, sy, sxx, syy, sxy])
                variance = (n*sxx-sx*sx)*(n*syy-sy*sy)
                if variance > 0:
                    coefficient = max(-1., min(1., (n*sxy-sx*sy)/math.sqrt(variance)))
            line.append(coefficient)
        matrix.append(line)
    return {'features': columns, 'matrix': matrix, 'method': 'Pearson SQL aggregates'}


def summary(session, filters) -> dict:
    result = overview(session, filters)
    brands, _ = grouped(session, filters, 'brand', 1, 3)
    return result | {'most_listed_brands': brands,
                     'notes': ['Data adalah listing historis, bukan harga pasar real-time.',
                               'Tahun produksi adalah kohort kendaraan, bukan waktu observasi harga.',
                               'Tanggal listing dan bahan bakar tidak tersedia; lokasi Unknown berasal dari sumber.']}
