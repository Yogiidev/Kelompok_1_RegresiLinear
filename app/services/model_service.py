from datetime import datetime
from sqlalchemy import select, update
from sqlalchemy.dialects.mysql import insert
from sqlalchemy.orm import Session

from app.core.database import get_engine
from app.utils.response import serialize_record

from app.models import ModelVersion


def register_model(session, metadata: dict) -> ModelVersion:
    # Lock all versions to serialize activation with other registrars.
    session.scalars(select(ModelVersion).with_for_update()).all()
    session.execute(update(ModelVersion).values(is_active=False))
    values = dict(
        model_name=metadata['model_name'], model_version=metadata['version'],
        algorithm=metadata['algorithm'], model_path='model/model_kelompok.pkl',
        dataset_checksum=metadata['dataset_checksum'], training_data_count=metadata['training_rows'],
        testing_data_count=metadata['testing_rows'], feature_count=len(metadata['features']),
        r2_score=metadata['evaluation_metrics']['r2'], mae=metadata['evaluation_metrics']['mae'],
        rmse=metadata['evaluation_metrics']['rmse'], metadata=metadata, is_active=True,
        trained_at=datetime.fromisoformat(metadata['trained_at']).replace(tzinfo=None),
    )
    statement = insert(ModelVersion.__table__).values(**values)
    session.execute(statement.on_duplicate_key_update(**values))
    session.flush()
    return session.scalar(select(ModelVersion).where(ModelVersion.model_version == metadata['version']))


def active_model(session, version: str) -> ModelVersion | None:
    return session.scalar(select(ModelVersion).where(ModelVersion.model_version == version,
                                                       ModelVersion.is_active.is_(True)))


def public_model_info(ml, include_versions: bool = False) -> dict:
    keys = ['model_name', 'algorithm', 'estimator', 'version', 'trained_at', 'dataset',
            'raw_rows', 'clean_rows', 'training_rows', 'testing_rows', 'features', 'target',
            'currency', 'random_state', 'split', 'preprocessing', 'limitations', 'dependencies',
            'initial_features', 'feature_selection', 'feature_types']
    result = {key: ml.metadata[key] for key in keys}
    result.update(feature_count=len(ml.metadata['features']),
                  encoded_feature_count=ml.metadata['preparation_summary']['features_after_encoding'])
    if include_versions:
        with Session(get_engine()) as session:
            records = session.scalars(select(ModelVersion).order_by(ModelVersion.id.desc()).limit(100)).all()
            result['registered_versions'] = [serialize_record(row, {'model_path', 'model_metadata'}) for row in records]
    return result


def model_evaluation(ml) -> dict:
    return ml.metrics | {
        'visualization': {key: value for key, value in ml.evaluation.items() if key != 'version'},
        'interpretation': [
            'R² mengukur variasi target yang dijelaskan relatif terhadap rata-rata data evaluasi; bukan persentase akurasi.',
            'MAE adalah rata-rata kesalahan absolut dalam IDR. RMSE dalam IDR memberi bobot lebih besar pada kesalahan besar.',
            f"R² training {ml.metrics['train']['r2']:.6f} dan testing {ml.metrics['test']['r2']:.6f} menunjukkan gap generalisasi.",
            'Metrik test utama memakai seluruh test set. deployment_support memisahkan cakupan API dan metrik subset didukung.',
            'Rank dan condition number pada visualization.design_matrix menunjukkan keterbatasan interpretasi koefisien akibat multikolinearitas.',
            'Koefisien menunjukkan asosiasi pada skala transformasi, bukan pengaruh sebab-akibat.',
        ],
    }
