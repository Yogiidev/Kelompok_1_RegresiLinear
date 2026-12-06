from fastapi import APIRouter, Depends
from app.core.database import get_db
from app.schemas.car_listing import BenchmarkInput, BenchmarkResult
from app.schemas.common import Envelope
from app.services.car_service import benchmark
from app.services.ml_service import get_ml
from app.utils.response import success

router = APIRouter(tags=['2. Benchmark Harga Historis'])


@router.post('/predict/benchmark', response_model=Envelope[BenchmarkResult],
             summary='Posisi estimasi terhadap harga kendaraan historis sejenis',
             description='Merek/varian sama dan toleransi tahun ±2. Statistik dan histogram memakai seluruh kecocokan MySQL. Tidak menyimpan history.')
def historical_benchmark(body: BenchmarkInput, ml=Depends(get_ml), db=Depends(get_db)):
    return success(benchmark(db, ml, body.car, body.limit, body.bins))
