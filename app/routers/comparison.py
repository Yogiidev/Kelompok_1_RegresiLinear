from fastapi import APIRouter, Depends
from app.schemas.common import Envelope
from app.schemas.comparison import ComparisonInput, ComparisonResult
from app.services.comparison_service import compare
from app.services.ml_service import get_ml
from app.utils.response import success

router = APIRouter(tags=['3. Perbandingan Mobil'])


@router.post('/compare', response_model=Envelope[ComparisonResult], summary='Bandingkan kendaraan dan harga penawaran',
             description='Kirim 2-5 kendaraan, atau satu kendaraan dengan offered_price. Selisih penawaran terhadap estimasi dibagi estimasi × 100. Tidak menyimpan history.')
def comparison(body: ComparisonInput, ml=Depends(get_ml)):
    return success(compare(ml, body.cars))
