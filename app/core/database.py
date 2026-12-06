from functools import lru_cache

from sqlalchemy import URL, create_engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import DeclarativeBase, Session

from app.core.config import get_settings
from app.core.exceptions import AppError


class Base(DeclarativeBase):
    pass


@lru_cache
def get_engine():
    settings = get_settings()
    if settings.db_user is None or settings.db_password is None:
        raise AppError(503, 'DATABASE_UNAVAILABLE', 'Konfigurasi MySQL belum tersedia.')
    url = URL.create('mysql+pymysql', username=settings.db_user, password=settings.db_password,
                     host=settings.db_host, port=settings.db_port, database=settings.db_name,
                     query={'charset': 'utf8mb4'})
    return create_engine(url, pool_pre_ping=True, pool_recycle=1800,
                         connect_args={'connect_timeout': 3, 'init_command': "SET time_zone = '+00:00'"},
                         pool_size=5, max_overflow=5)


def get_db():
    try:
        with Session(get_engine()) as session:
            yield session
    except SQLAlchemyError as exc:
        raise AppError(503, 'DATABASE_UNAVAILABLE', 'Layanan database belum tersedia.') from exc
