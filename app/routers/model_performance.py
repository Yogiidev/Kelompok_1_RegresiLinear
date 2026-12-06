from fastapi import APIRouter, Depends
from app.schemas.common import Envelope
from app.schemas.model_performance import EvaluationMetrics
from app.services.ml_service import get_ml
from app.services.model_service import model_evaluation, public_model_info
from app.utils.response import success

router = APIRouter(tags=['9. Evaluasi Model'])


@router.get('/model', response_model=Envelope[dict], summary='Identitas, fitur, seleksi, preprocessing, dan versi model',
            description='include_versions=true menambahkan maksimum 100 versi terdaftar dari MySQL. Default hanya memakai artefak aktif dalam memori.')
def info(include_versions: bool = False, ml=Depends(get_ml)):
    return success(public_model_info(ml, include_versions))


@router.get('/model/evaluation', response_model=Envelope[EvaluationMetrics], summary='Metrik, grafik evaluasi, cakupan API, dan interpretasi')
def evaluation(ml=Depends(get_ml)):
    return success(model_evaluation(ml))


@router.get('/model/coefficients', response_model=Envelope[dict], summary='Intercept dan koefisien pada skala transformasi')
def coefficients(ml=Depends(get_ml)):
    return success(ml.metadata['coefficients'])
