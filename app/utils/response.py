from datetime import datetime
from decimal import Decimal
from math import ceil
from sqlalchemy.inspection import inspect


def success(data, message: str = 'Data berhasil diperoleh') -> dict:
    return {'status': 'sukses', 'message': message, 'data': data}


def paginated(data: list, page: int, limit: int, total: int) -> dict:
    return success(data) | {'pagination': {'page': page, 'limit': limit, 'total': total,
                                          'total_pages': ceil(total / limit)}}


def prediction_response(result: dict) -> dict:
    # prediksi is the module contract; data keeps the same shape as batch results.
    return success(result, 'Prediksi harga berhasil dilakukan') | {
        'prediksi': result['predicted_price']}


def serialize_record(record, exclude: set | None = None) -> dict:
    result = {}
    for attribute in inspect(record).mapper.column_attrs:
        if attribute.key in (exclude or set()):
            continue
        value = getattr(record, attribute.key)
        if isinstance(value, Decimal):
            value = float(value)
        if isinstance(value, datetime):
            value = value.isoformat() + 'Z'
        result[attribute.key] = value
    return result
