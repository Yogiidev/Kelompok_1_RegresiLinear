from fastapi import APIRouter, Depends
from app.schemas.common import Envelope
from app.services.ml_service import get_ml
from app.utils.response import success

router = APIRouter(tags=['8. Informasi Dataset'])


@router.get('/dataset', response_model=Envelope[dict], summary='Identitas, kualitas, cleaning, dan pembagian dataset')
def dataset(ml=Depends(get_ml)):
    audit = ml.metadata['dataset_audit']
    keys = ['file', 'raw_rows', 'raw_columns', 'cleaning', 'numeric_summary', 'has_listing_time',
            'source_url', 'license', 'collection_period', 'missing_before', 'missing_after',
            'duplicates_before', 'duplicates_after', 'outliers_iqr', 'category_normalization',
            'instalment_price_correlation', 'mileage_interpretation']
    return success({key: audit[key] for key in keys} | {
        'source': 'Used Car Listings in Indonesia, disebut Kaggle dalam brief; penerbit asli belum terverifikasi.',
        'clean_rows': ml.metadata['clean_rows'], 'features': ml.metadata['features'],
        'target': ml.metadata['target'], 'training_rows': ml.metadata['training_rows'],
        'testing_rows': ml.metadata['testing_rows'], 'split': ml.metadata['split'],
        'attributes': [item['name'] for item in audit['dictionary']],
    })


@router.get('/dataset/dictionary', response_model=Envelope[list[dict]], summary='Arti, tipe, satuan, dan peran seluruh atribut')
def dictionary(ml=Depends(get_ml)):
    return success(ml.metadata['dataset_audit']['dictionary'])
