from sqlalchemy import case, func, or_, select

from app.models import CarListing as Car
from app.services.prediction_service import estimate
from app.utils.response import serialize_record


def conditions(filters) -> list:
    clauses = []
    for name, value in filters.model_dump(exclude_none=True).items():
        if name == 'q':
            clauses.append(or_(*(column.contains(value, autoescape=True)
                                 for column in [Car.brand, Car.model, Car.location])))
        elif name.endswith('_min'):
            clauses.append(getattr(Car, name[:-4]) >= value)
        elif name.endswith('_max'):
            clauses.append(getattr(Car, name[:-4]) <= value)
        else:
            clauses.append(getattr(Car, name) == value)
    return clauses


def list_cars(session, filters, page: int, limit: int, sort_by: str, sort_order: str):
    clauses = conditions(filters)
    total = session.scalar(select(func.count()).select_from(Car).where(*clauses))
    column = getattr(Car, sort_by)
    order = column.desc() if sort_order == 'desc' else column.asc()
    rows = session.scalars(select(Car).where(*clauses).order_by(order, Car.id)
                           .offset((page - 1) * limit).limit(limit)).all()
    return rows, total


def median_price(session, clauses: list, count: int) -> float | None:
    if count == 0:
        return None
    prices = session.scalars(select(Car.price).where(*clauses).order_by(Car.price)
                              .offset((count - 1) // 2).limit(2 if count % 2 == 0 else 1)).all()
    return float(sum(prices) / len(prices))


def price_distribution(session, clauses: list, bins: int) -> dict:
    count, low, high = session.execute(select(func.count(), func.min(Car.price), func.max(Car.price))
                                      .select_from(Car).where(*clauses)).one()
    if not count:
        rows = []
    elif low == high:
        rows = [{'lower': float(low), 'upper': float(high), 'count': count}]
    else:
        low, high = float(low), float(high)
        width = (high - low) / bins
        bucket = func.least(func.floor((Car.price - low) / width), bins - 1)
        counts = dict(session.execute(select(bucket, func.count()).where(*clauses).group_by(bucket)).all())
        rows = [{'lower': low+i*width, 'upper': high if i == bins-1 else low+(i+1)*width,
                 'count': counts.get(i, 0)} for i in range(bins)]
    return {'bins': rows, 'currency': 'IDR', 'last_bin_includes_upper': True}


def benchmark(session, ml, car, limit: int, bins: int) -> dict:
    prediction = estimate(ml, car)
    value = prediction['predicted_price']
    clauses = [Car.brand == car.brand, Car.model == car.model,
               Car.production_year.between(car.production_year-2, car.production_year+2)]
    count, low, high, mean, below, equal = session.execute(select(
        func.count(), func.min(Car.price), func.max(Car.price), func.avg(Car.price),
        func.sum(case((Car.price < value, 1), else_=0)),
        func.sum(case((Car.price == value, 1), else_=0)),
    ).select_from(Car).where(*clauses)).one()
    below, equal = int(below or 0), int(equal or 0)
    median = median_price(session, clauses, count)
    rows = session.scalars(select(Car).where(*clauses).order_by(
        func.abs(Car.production_year-car.production_year), func.abs(Car.mileage-car.mileage),
        case((Car.transmission == car.transmission, 0), else_=1),
        case((Car.location == car.location, 0), else_=1), Car.id,
    ).limit(500)).all()
    position = None
    if count:
        position = {
            'status': 'below_minimum' if value < low else 'above_maximum' if value > high else 'within_range',
            'percentile_rank': (below + .5*equal) / count * 100,
            'below_count': below, 'equal_count': equal, 'above_count': count-below-equal,
            'difference_from_median': value-median,
            'difference_percentage_from_median': (value-median)/median*100,
            'method': '100 × (jumlah harga lebih rendah + 0,5 × jumlah harga sama) / jumlah pembanding',
        }
    markers = [{'label': 'Estimasi model', 'price': value}]
    if median is not None:
        markers.append({'label': 'Median historis', 'price': median})
    if car.offered_price is not None:
        markers.append({'label': 'Harga penawaran', 'price': car.offered_price})
    warnings = []
    if not count:
        warnings.append('Tidak ada kendaraan historis dengan merek/varian sama dan tahun dalam toleransi dua tahun.')
    elif count < 5:
        warnings.append('Pembanding kurang dari lima listing; statistik kurang mewakili variasi kendaraan.')
    if count > len(rows):
        warnings.append('Scatter dibatasi 500 pembanding; statistik dan histogram memakai seluruh kecocokan.')
    return {
        'prediction': prediction,
        'historical': {'count': count, 'minimum_price': float(low) if low is not None else None,
                       'maximum_price': float(high) if high is not None else None,
                       'average_price': float(mean) if mean is not None else None, 'median_price': median},
        'relative_position': position,
        'cars': [serialize_record(row) | {'similarity': {
            'year_distance': abs(row.production_year-car.production_year),
            'mileage_distance': abs(row.mileage-car.mileage),
            'transmission_match': row.transmission == car.transmission,
            'location_match': row.location == car.location,
        }} for row in rows[:limit]],
        'criteria': {'brand': car.brand, 'model': car.model, 'year_tolerance': 2,
                     'ranking': ['year_distance', 'mileage_distance', 'transmission_match', 'location_match', 'id'],
                     'scope': 'Harga penawaran listing historis, tanpa pelonggaran otomatis.'},
        'visualization': {
            'price_distribution': price_distribution(session, clauses, bins), 'markers': markers,
            'scatter': {'x': 'mileage', 'y': 'price', 'sample_limit': 500,
                        'points': [{'id': row.id, 'mileage': row.mileage, 'price': float(row.price),
                                    'production_year': row.production_year} for row in rows]},
        },
        'warnings': warnings,
    }
