from pydantic import Field, model_validator
from app.schemas.common import StrictModel
from app.schemas.prediction import CarInput, PredictionResult, EXAMPLE


class ComparisonInput(StrictModel):
    model_config = {'json_schema_extra': {'examples': [{
        'cars': [EXAMPLE, EXAMPLE | {'mileage': EXAMPLE.get('mileage', 0) + 1000}],
    }]}}
    cars: list[CarInput] = Field(min_length=1, max_length=5)

    @model_validator(mode='after')
    def comparison_target(self):
        if len(self.cars) == 1 and self.cars[0].offered_price is None:
            raise ValueError('Perbandingan satu kendaraan memerlukan offered_price; atau kirim 2-5 kendaraan.')
        return self


class ComparedCar(StrictModel):
    input: CarInput
    result: PredictionResult
    difference_from_first: float
    difference_percentage_from_first: float


class ComparisonResult(StrictModel):
    cars: list[ComparedCar]
    reference_index: int
    currency: str
    highest_estimate_index: int
    lowest_estimate_index: int
    visualization: dict
    interpretation: str
