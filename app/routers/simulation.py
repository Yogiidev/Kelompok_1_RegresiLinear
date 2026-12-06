from fastapi import APIRouter, Depends
from app.schemas.common import Envelope
from app.schemas.simulation import Scenario, SimulationInput, SimulationResult
from app.services.ml_service import get_ml
from app.services.simulation_service import simulate
from app.utils.response import success

router = APIRouter(tags=['4. Simulasi Harga'])


@router.post('/simulate', response_model=Envelope[SimulationResult], summary='Simulasikan satu atau beberapa perubahan spesifikasi',
             description='Isi baseline dan tepat satu dari changes atau scenarios (maksimum 10). Perubahan hanya spesifikasi, tanpa interpretasi sebab-akibat dan tanpa history.')
def simulation(body: SimulationInput, ml=Depends(get_ml)):
    scenarios = body.scenarios if body.scenarios is not None else [Scenario(name='Skenario', changes=body.changes)]
    return success(simulate(ml, body.baseline, scenarios))
