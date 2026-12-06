from app.core.exceptions import AppError
from app.schemas.prediction import CarInput
from app.services.prediction_service import estimate


def simulate(ml, baseline, scenarios: list) -> dict:
    original = estimate(ml, baseline)
    results = []
    for scenario in scenarios:
        if 'offered_price' in scenario.changes:
            raise AppError(422, 'INVALID_SCENARIO', 'Skenario hanya mengubah spesifikasi kendaraan.')
        changed = CarInput.model_validate(baseline.model_dump() | scenario.changes)
        result = estimate(ml, changed)
        difference = result['predicted_price'] - original['predicted_price']
        results.append({'name': scenario.name, 'changes': scenario.changes, 'result': result,
                        'difference': difference, 'difference_percentage': difference / original['predicted_price'] * 100})
    return {'baseline': original, 'scenarios': results,
            'interpretation': 'Perubahan estimasi model, tanpa interpretasi sebab-akibat.',
            'visualization': {'labels': ['Baseline'] + [row['name'] for row in results],
                              'prices': [original['predicted_price']] + [row['result']['predicted_price'] for row in results],
                              'unit': 'IDR'}}
