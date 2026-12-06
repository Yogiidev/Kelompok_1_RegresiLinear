from typing import Literal
from pydantic import ConfigDict, Field, model_validator
from app.schemas.common import StrictModel

SortField = Literal['id', 'brand', 'model', 'production_year', 'mileage', 'price']
GroupField = Literal['brand', 'model', 'production_year', 'transmission', 'location']


class CarFilters(StrictModel):
    model_config = ConfigDict(extra='ignore', allow_inf_nan=False)
    q: str | None = Field(default=None, min_length=1, max_length=160, description='Cari merek, model, atau lokasi.')
    brand: str | None = Field(default=None, min_length=1, max_length=80)
    model: str | None = Field(default=None, min_length=1, max_length=160)
    production_year_min: int | None = Field(default=None, ge=1886, le=2026)
    production_year_max: int | None = Field(default=None, ge=1886, le=2026)
    price_min: float | None = Field(default=None, ge=0, le=1e15)
    price_max: float | None = Field(default=None, ge=0, le=1e15)
    mileage_min: int | None = Field(default=None, ge=0, le=2_000_000)
    mileage_max: int | None = Field(default=None, ge=0, le=2_000_000)
    transmission: str | None = Field(default=None, min_length=1, max_length=40)
    location: str | None = Field(default=None, min_length=1, max_length=100)

    @model_validator(mode='after')
    def valid_ranges(self):
        for prefix in ['production_year', 'price', 'mileage']:
            lower, upper = getattr(self, f'{prefix}_min'), getattr(self, f'{prefix}_max')
            if lower is not None and upper is not None and lower > upper:
                raise ValueError(f'{prefix}_min harus <= {prefix}_max')
        return self
