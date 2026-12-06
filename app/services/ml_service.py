import hashlib
import json
import logging

import joblib
import numpy as np
import pandas as pd
from fastapi import Request
from sklearn.linear_model import LinearRegression

from app.core.config import get_settings
from app.core.exceptions import AppError

logger = logging.getLogger('autovalue')


class MLService:
    def __init__(self):
        self.pipeline = None
        self.metadata = None
        self.metrics = {}
        self.evaluation = {}

    def load(self) -> None:
        settings = get_settings()
        path = settings.resolve(settings.model_path)
        try:
            metadata = json.loads((path.parent / 'model_metadata.json').read_text(encoding='utf-8'))
            evaluation = json.loads((path.parent / 'evaluation_metrics.json').read_text(encoding='utf-8'))
            if hashlib.sha256(path.read_bytes()).hexdigest() != metadata['artifact_sha256']:
                raise ValueError('Checksum artefak berbeda.')
            for component in [evaluation, evaluation['visualization'], metadata['coefficients']]:
                if component['version'] != metadata['version']:
                    raise ValueError('Versi artefak berbeda.')
            pipeline = joblib.load(path)
            if not isinstance(pipeline.named_steps['regression'], LinearRegression):
                raise ValueError('Estimator tidak sesuai.')
            if pipeline.feature_names_in_.tolist() != metadata['features']:
                raise ValueError('Daftar fitur tidak konsisten.')
            self.pipeline, self.metadata = pipeline, metadata
            self.metrics = {key: evaluation[key] for key in [
                'version', 'train', 'test', 'baseline', 'cross_validation', 'selected_configuration',
                'test_only_categories', 'groups_disjoint', 'interval', 'deployment_support']}
            self.evaluation = evaluation['visualization']
        except Exception:
            self.pipeline, self.metadata, self.metrics, self.evaluation = None, None, {}, {}
            logger.exception('Pemuatan model gagal. Periksa artefak lokal.')

    def require_ready(self) -> None:
        if self.pipeline is None:
            raise AppError(503, 'MODEL_UNAVAILABLE', 'Model belum tersedia atau artefaknya tidak konsisten.')

    def validate(self, car) -> list[str]:
        self.require_ready()
        inputs = car.model_dump()
        warnings = []
        for feature in self.metadata['feature_metadata']:
            name = feature['name']
            value = inputs[name]
            if feature['data_type'] == 'string':
                if value not in feature['options']:
                    raise AppError(422, 'UNSUPPORTED_CATEGORY', 'Kategori belum dipelajari model.', [{'field': name}])
            elif value < feature['observed_min'] or value > feature['observed_max']:
                warnings.append(f'{name} berada di luar rentang training. Estimasi merupakan ekstrapolasi.')
        if car.model not in self.metadata['brand_models'].get(car.brand, []):
            raise AppError(422, 'INVALID_BRAND_MODEL', 'Kombinasi merek dan model tidak didukung training.')
        return warnings

    def predict(self, car) -> tuple[float, list[str]]:
        warnings = self.validate(car)
        features = self.metadata['features']
        frame = pd.DataFrame([car.model_dump()], columns=features)
        value = float(self.pipeline.predict(frame)[0])
        if not np.isfinite(value) or value <= 0 or value > 1e15:
            raise AppError(400, 'UNUSABLE_ESTIMATE', 'Model tidak menghasilkan estimasi harga yang layak untuk input ini.')
        warnings.append('Rentang prediksi belum dikalibrasi. Hasil adalah estimasi titik harga penawaran historis.')
        return value, warnings


def get_ml(request: Request) -> MLService:
    service = request.app.state.ml
    service.require_ready()
    return service
