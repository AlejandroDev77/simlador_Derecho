import urllib.parse
from pathlib import Path
from typing import List, Optional
from pydantic_settings import BaseSettings

_BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
_ENV_PATH = _BACKEND_DIR / ".env"


class Settings(BaseSettings):
    OPENAI_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    LLM_PROVIDER: str = "openai"
    OPENAI_MODEL: str = "gpt-4o-mini"

    # Parámetros directos estilo Laravel / PostgreSQL
    DB_CONNECTION: str = "pgsql"
    DB_HOST: Optional[str] = None
    DB_PORT: int = 5432
    DB_DATABASE: Optional[str] = None
    DB_USERNAME: Optional[str] = None
    DB_PASSWORD: Optional[str] = None

    # URL directa opcional
    DATABASE_URL: Optional[str] = None

    ENVIRONMENT: str = "development"
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    @property
    def normalized_database_url(self) -> str:
        # 1. Si se configuraron variables DB_HOST y DB_DATABASE
        if self.DB_HOST and self.DB_DATABASE:
            driver = "postgresql+psycopg2" if self.DB_CONNECTION in ("pgsql", "postgres", "postgresql") else self.DB_CONNECTION
            user = self.DB_USERNAME or "postgres"
            pwd = urllib.parse.quote_plus(self.DB_PASSWORD or "")
            auth = f"{user}:{pwd}@" if pwd else f"{user}@"
            return f"{driver}://{auth}{self.DB_HOST}:{self.DB_PORT}/{self.DB_DATABASE}"

        # 2. Si se configuró DATABASE_URL directamente
        url = (self.DATABASE_URL or "").strip()
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql+psycopg2://", 1)
        if url.startswith("postgresql://") and not url.startswith("postgresql+"):
            return url.replace("postgresql://", "postgresql+psycopg2://", 1)
        if url:
            return url

        # 3. Fallback a SQLite local
        return "sqlite:///./simulador.db"

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    class Config:
        env_file = str(_ENV_PATH) if _ENV_PATH.exists() else ".env"
        extra = "ignore"


settings = Settings()

