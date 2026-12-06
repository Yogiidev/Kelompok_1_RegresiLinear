from typing import Generic, Literal, TypeVar
from pydantic import BaseModel, ConfigDict, Field

T = TypeVar('T')


class StrictModel(BaseModel):
    model_config = ConfigDict(extra='forbid', allow_inf_nan=False)


class Envelope(BaseModel, Generic[T]):
    status: Literal['sukses'] = 'sukses'
    message: str = 'Data berhasil diperoleh'
    data: T


class Pagination(BaseModel):
    page: int
    limit: int
    total: int
    total_pages: int


class Paginated(Envelope[list[dict]]):
    pagination: Pagination


class ErrorDetail(BaseModel):
    code: str
    details: list = Field(default_factory=list)


class ErrorResponse(BaseModel):
    status: Literal['error'] = 'error'
    message: str
    error: ErrorDetail
