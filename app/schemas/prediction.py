import json
from datetime import datetime, timezone
from typing import Annotated
from pydantic import ConfigDict, Field, field_validator, model_validator

from app.core.config import get_settings
from app.schemas.common import Envelope, Paginated, StrictModel

Flag = Annotated[int, Field(strict=True, ge=0, le=1)]
METADATA_PATH = get_settings().resolve(get_settings().model_path).parent / 'model_metadata.json'
try:
    EXAMPLE = json.loads(METADATA_PATH.read_text(encoding='utf-8')).get('example_input', {})
except (OSError, ValueError):
    EXAMPLE = {}


class CarInput(StrictModel):
    model_config = ConfigDict(extra='forbid', allow_inf_nan=False, json_schema_extra={'examples': [EXAMPLE]})
    brand: str = Field(min_length=1, max_length=80, description='Merek dari metadata training.')
    model: str = Field(min_length=1, max_length=160, description='Nama model beserta varian, sesuai kolom car name.')
    production_year: int = Field(strict=True, ge=1886, le=2026)
    mileage: int = Field(strict=True, ge=0, le=2_000_000, description='Jarak tempuh dalam km, contoh 72140.')
    transmission: str = Field(min_length=1, max_length=40)
    location: str = Field(min_length=1, max_length=100)
    rear_camera: Flag
    sun_roof: Flag
    auto_retract_mirror: Flag
    electric_parking_brake: Flag
    map_navigator: Flag
    vehicle_stability_control: Flag
    keyless_push_start: Flag
    sports_mode: Flag
    camera_360_view: Flag
    power_sliding_door: Flag
    auto_cruise_control: Flag
    offered_price: float | None = Field(default=None, gt=0, le=1e15, description='Harga penawaran pembanding dalam IDR.')


class BatchInput(StrictModel):
    model_config = ConfigDict(json_schema_extra={'examples': [{'cars': [EXAMPLE]}]})
    cars: list[CarInput] = Field(min_length=1, max_length=50)


class MarketComparison(StrictModel):
    offered_price: float
    difference: float
    difference_percentage: float
    status: str


class PredictionModel(StrictModel):
    algorithm: str
    version: str


class PredictionResult(StrictModel):
    prediction_id: int | None
    prediction_code: str
    predicted_price: float = Field(gt=0)
    currency: str
    price_range: dict | None
    market_comparison: MarketComparison | None
    model: PredictionModel
    warnings: list[str]
    history_saved: bool


class PredictionResponse(Envelope[PredictionResult]):
    prediksi: float


class HistoryFilters(StrictModel):
    model_config = ConfigDict(extra='ignore', allow_inf_nan=False)
    q: str | None = Field(default=None, min_length=1, max_length=160)
    brand: str | None = Field(default=None, min_length=1, max_length=80)
    model: str | None = Field(default=None, min_length=1, max_length=160)
    model_version: str | None = Field(default=None, min_length=1, max_length=80)
    created_from: datetime | None = None
    created_to: datetime | None = None
    price_min: float | None = Field(default=None, ge=0, le=1e15)
    price_max: float | None = Field(default=None, ge=0, le=1e15)

    @field_validator('created_from', 'created_to')
    @classmethod
    def utc_timestamp(cls, value):
        return value.astimezone(timezone.utc).replace(tzinfo=None) if value and value.tzinfo else value

    @model_validator(mode='after')
    def valid_ranges(self):
        for lower, upper in [(self.created_from, self.created_to), (self.price_min, self.price_max)]:
            if lower is not None and upper is not None and lower > upper:
                raise ValueError('Batas minimum tidak boleh melampaui maksimum.')
        return self


class HistoryResponse(Paginated):
    summary: dict
