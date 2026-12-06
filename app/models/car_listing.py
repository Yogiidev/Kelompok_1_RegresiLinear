from datetime import datetime
from decimal import Decimal

from sqlalchemy import CheckConstraint, DateTime, Integer, JSON, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class CarListing(Base):
    __tablename__ = 'car_listings'
    __table_args__ = (
        CheckConstraint('price > 0', name='ck_car_price_positive'),
        CheckConstraint('mileage >= 0', name='ck_car_mileage_nonnegative'),
        {'mysql_engine': 'InnoDB', 'mysql_charset': 'utf8mb4'},
    )
    id: Mapped[int] = mapped_column(primary_key=True)
    source_record_hash: Mapped[str] = mapped_column(String(64), unique=True)
    brand: Mapped[str] = mapped_column(String(80), index=True)
    model: Mapped[str] = mapped_column(String(160), index=True)
    production_year: Mapped[int] = mapped_column(Integer, index=True)
    mileage: Mapped[int] = mapped_column(Integer, index=True)
    transmission: Mapped[str] = mapped_column(String(40), index=True)
    location: Mapped[str] = mapped_column(String(100), index=True)
    price: Mapped[Decimal] = mapped_column(Numeric(18, 2), index=True)
    source_data: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
