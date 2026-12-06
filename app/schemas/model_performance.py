from app.schemas.common import StrictModel


class RegressionMetrics(StrictModel):
    r2: float
    mae: float
    rmse: float


class EvaluationMetrics(StrictModel):
    version: str
    test: RegressionMetrics
    train: RegressionMetrics
    baseline: RegressionMetrics
    cross_validation: dict
    selected_configuration: str
    test_only_categories: dict[str, list[str]]
    groups_disjoint: bool
    interval: dict
    deployment_support: dict
    visualization: dict
    interpretation: list[str]
