from app.schemas.common import StrictModel


class FeatureMetadata(StrictModel):
    name: str
    label: str
    description: str
    data_type: str
    input_type: str
    required: bool
    used_by_model: bool
    unit: str | None
    min_value: int | None
    max_value: int | None
    observed_min: int | None
    observed_max: int | None
    options: list[str | int]
    placeholder: str
    dependencies: list[str]
    validation_rules: list[str]


class FormMetadata(StrictModel):
    features: list[FeatureMetadata]
    optional_fields: list[dict]
    brand_models: dict[str, list[str]]
    groups: dict[str, list[str]]
    model_version: str
    currency: str
    limits: dict[str, int]
    capabilities: dict[str, bool]
    examples: dict
