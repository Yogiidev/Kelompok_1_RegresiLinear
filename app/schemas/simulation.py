from pydantic import Field, model_validator
from app.schemas.common import StrictModel
from app.schemas.prediction import CarInput, PredictionResult, EXAMPLE


class Scenario(StrictModel):
    name: str = Field(min_length=1, max_length=100)
    changes: dict = Field(min_length=1, max_length=17)


class SimulationInput(StrictModel):
    model_config = {'json_schema_extra': {'examples': [{
        'baseline': EXAMPLE,
        'changes': {'mileage': EXAMPLE.get('mileage', 0) + 1000},
    }]}}
    baseline: CarInput
    changes: dict | None = Field(default=None, min_length=1, max_length=17)
    scenarios: list[Scenario] | None = Field(default=None, min_length=1, max_length=10)

    @model_validator(mode='after')
    def one_scenario_format(self):
        if (self.changes is None) == (self.scenarios is None):
            raise ValueError('Isi tepat satu dari changes atau scenarios.')
        return self


class ScenarioResult(StrictModel):
    name: str
    changes: dict
    result: PredictionResult
    difference: float
    difference_percentage: float


class SimulationResult(StrictModel):
    baseline: PredictionResult
    scenarios: list[ScenarioResult]
    interpretation: str
    visualization: dict
