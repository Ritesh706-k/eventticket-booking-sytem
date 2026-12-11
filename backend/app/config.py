"""Application settings, loaded from environment variables (or a .env file)."""
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg2://ticketing:ticketing@localhost:5432/ticketing"
    jwt_secret: str = "dev-only-secret-change-me-please-0123456789"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60
    admin_email: str = "admin@example.com"
    admin_password: str = "Admin@12345"


@lru_cache
def get_settings() -> Settings:
    return Settings()
