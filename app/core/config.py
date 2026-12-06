from pathlib import Path
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / '.env', extra='ignore')
    app_name: str = 'AutoValue'
    app_host: str = '127.0.0.1'
    app_port: int = 5001
    db_host: str = 'localhost'
    db_port: int = 3306
    db_user: str | None = None
    db_password: str | None = None
    db_name: str = 'autovalue_db'
    model_path: Path = Path('model/model_kelompok.pkl')
    dataset_path: Path = Path('dataset/data_mentah.csv')
    processed_dataset_path: Path = Path('dataset/processed/data_bersih.csv')
    cors_origins: str = 'http://localhost:3000,http://localhost:5173'

    def resolve(self, path: Path) -> Path:
        return ROOT / path


@lru_cache
def get_settings() -> Settings:
    return Settings()
