import logging
from uuid import uuid4

from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.database import get_engine
from app.core.exceptions import AppError
from app.services.model_service import active_model
from sqlalchemy import func, or_, select
from app.models import ModelVersion, PredictionHistory

logger = logging.getLogger('autovalue')


def estimate(ml, car) -> dict:
    value, warnings = ml.predict(car)
    comparison = None
    if car.offered_price is not None:
        difference = car.offered_price - value
        status = 'above_estimate' if difference > 0 else 'below_estimate' if difference < 0 else 'equal_to_estimate'
        comparison = {'offered_price': car.offered_price, 'difference': difference,
                      'difference_percentage': difference / value * 100, 'status': status}
    return {
        'prediction_id': None, 'prediction_code': 'PRD-' + uuid4().hex,
        'predicted_price': value, 'currency': 'IDR', 'price_range': None,
        'market_comparison': comparison,
        'model': {'algorithm': ml.metadata['algorithm'], 'version': ml.metadata['version']},
        'warnings': warnings, 'history_saved': False,
    }


def predict_and_save(ml, cars: list) -> list[dict]:
    results = [estimate(ml, car) for car in cars]
    try:
        with Session(get_engine()) as session, session.begin():
            version = active_model(session, ml.metadata['version'])
            if version is None:
                raise AppError(503, 'MODEL_VERSION_UNREGISTERED', 'Versi model belum terdaftar aktif di MySQL.')
            records = [save_history(session, result, car.model_dump(), version.id)
                       for car, result in zip(cars, results)]
            identifiers = [record.id for record in records]
        for result, identifier in zip(results, identifiers):
            result.update(prediction_id=identifier, history_saved=True)
    except (SQLAlchemyError, AppError):
        logger.warning('Penyimpanan riwayat gagal. Hasil prediksi dikembalikan dengan history_saved=false.', exc_info=True)
        for result in results:
            result['warnings'].append('Riwayat gagal disimpan. Periksa kesiapan database dan registrasi versi model.')
    return results


def save_history(session, result: dict, inputs: dict, version_id: int) -> PredictionHistory:
    comparison = result['market_comparison'] or {}
    record = PredictionHistory(
        prediction_code=result['prediction_code'], input_data=inputs,
        predicted_price=result['predicted_price'], offered_price=inputs.get('offered_price'),
        lower_bound=None, upper_bound=None, price_difference=comparison.get('difference'),
        price_difference_percentage=comparison.get('difference_percentage'),
        market_comparison_status=comparison.get('status'), model_version_id=version_id,
        result_metadata={'warnings': result['warnings'], 'model': result['model']},
    )
    session.add(record)
    session.flush()
    return record


def history(session, filters, page: int, limit: int):
    clauses = []
    if filters.q:
        clauses.append(or_(
            PredictionHistory.prediction_code.contains(filters.q, autoescape=True),
            PredictionHistory.input_data['brand'].as_string().contains(filters.q, autoescape=True),
            PredictionHistory.input_data['model'].as_string().contains(filters.q, autoescape=True),
        ))
    for name in ['brand', 'model']:
        value = getattr(filters, name)
        if value is not None:
            clauses.append(PredictionHistory.input_data[name].as_string() == value)
    if filters.model_version:
        clauses.append(ModelVersion.model_version == filters.model_version)
    for name, column, operation in [
        ('created_from', PredictionHistory.created_at, 'min'),
        ('created_to', PredictionHistory.created_at, 'max'),
        ('price_min', PredictionHistory.predicted_price, 'min'),
        ('price_max', PredictionHistory.predicted_price, 'max'),
    ]:
        value = getattr(filters, name)
        if value is not None:
            clauses.append(column >= value if operation == 'min' else column <= value)
    query = select(PredictionHistory).join(ModelVersion).where(*clauses)
    total = session.scalar(select(func.count()).select_from(query.subquery()))
    records = session.scalars(query.order_by(PredictionHistory.id.desc())
                              .offset((page-1)*limit).limit(limit)).all()
    row = session.execute(select(
        func.avg(PredictionHistory.predicted_price).label('average_prediction'),
        func.min(PredictionHistory.predicted_price).label('minimum_prediction'),
        func.max(PredictionHistory.predicted_price).label('maximum_prediction'),
        func.avg(PredictionHistory.offered_price).label('average_offered_price'),
    ).select_from(PredictionHistory).join(ModelVersion).where(*clauses)).mappings().one()
    summary = {key: float(value) if value is not None else None for key, value in row.items()}
    return records, total, summary
