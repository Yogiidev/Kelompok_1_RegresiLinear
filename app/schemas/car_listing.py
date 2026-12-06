from pydantic import Field
from app.schemas.common import StrictModel
from app.schemas.prediction import CarInput, PredictionResult, EXAMPLE


class BenchmarkInput(StrictModel):
    model_config = {'json_schema_extra': {'examples': [{'car': EXAMPLE, 'limit': 5, 'bins': 10}]}}
    car: CarInput
    limit: int = Field(default=10, ge=1, le=20)
    bins: int = Field(default=10, ge=2, le=50)


class HistoricalPrices(StrictModel):
    count: int
    minimum_price: float | None
    maximum_price: float | None
    average_price: float | None
    median_price: float | None


class BenchmarkResult(StrictModel):
    prediction: PredictionResult
    historical: HistoricalPrices
    relative_position: dict | None
    cars: list[dict]
    criteria: dict
    visualization: dict
    warnings: list[str]
