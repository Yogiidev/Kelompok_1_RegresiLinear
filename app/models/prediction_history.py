from datetime import datetime
from decimal import Decimal

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, JSON, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class PredictionHistory(Base):
    __tablename__ = 'prediction_histories'
    __table_args__ = (
        CheckConstraint('predicted_price > 0', name='ck_history_price_positive'),
        CheckConstraint('offered_price IS NULL OR offered_price > 0', name='ck_history_offer_positive'),
        {'mysql_engine': 'InnoDB', 'mysql_charset': 'utf8mb4'},
    )
    id: Mapped[int] = mapped_column(primary_key=True)
    prediction_code: Mapped[str] = mapped_column(String(40), unique=True)
    input_data: Mapped[dict] = mapped_column(JSON)
    predicted_price: Mapped[Decimal] = mapped_column(Numeric(18, 2))
    offered_price: Mapped[Decimal | None] = mapped_column(Numeric(18, 2))
    lower_bound: Mapped[Decimal | None] = mapped_column(Numeric(18, 2))
    upper_bound: Mapped[Decimal | None] = mapped_column(Numeric(18, 2))
    price_difference: Mapped[Decimal | None] = mapped_column(Numeric(18, 2))
    price_difference_percentage: Mapped[Decimal | None] = mapped_column(Numeric(12, 4))
    market_comparison_status: Mapped[str | None] = mapped_column(String(40))
    model_version_id: Mapped[int] = mapped_column(ForeignKey('model_versions.id'), index=True)
    result_metadata: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), index=True)
