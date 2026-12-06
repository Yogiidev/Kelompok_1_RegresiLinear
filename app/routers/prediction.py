from fastapi import APIRouter, Depends
from app.schemas.common import Envelope
from app.schemas.prediction import BatchInput, CarInput, PredictionResponse, PredictionResult
from app.services.ml_service import get_ml
from app.services.prediction_service import predict_and_save
from app.utils.response import prediction_response, success

router = APIRouter(tags=['1. Prediksi Harga Mobil'])


@router.post('/predict', response_model=PredictionResponse, summary='Estimasi harga penawaran kendaraan',
             description='Memvalidasi kategori training, menjalankan pipeline, dan menyimpan riwayat jika MySQL siap. Harga dalam IDR. price_range bernilai null karena belum dikalibrasi.')
def predict(body: CarInput, ml=Depends(get_ml)):
    result = predict_and_save(ml, [body])[0]
    return prediction_response(result)


@router.post('/predict/batch', response_model=Envelope[list[PredictionResult]], summary='Prediksi maksimum 50 kendaraan',
             description='Seluruh input divalidasi sebelum penyimpanan. Riwayat satu batch disimpan dalam satu transaksi.')
def batch(body: BatchInput, ml=Depends(get_ml)):
    return success(predict_and_save(ml, body.cars))
