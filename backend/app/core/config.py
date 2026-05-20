"""Application configuration - 12-factor style."""
from functools import lru_cache
from typing import List, Optional

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings from environment."""

    # App
    APP_NAME: str = "Shelter PR API"
    APP_VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"

    # Security
    SECRET_KEY: str = "change-me-in-production-min-32-chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173"]
    CORS_CREDENTIALS: bool = True

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/shelter_pr"
    DATABASE_POOL_SIZE: int = 20
    DATABASE_MAX_OVERFLOW: int = 10
    DATABASE_ECHO: bool = False

    # AWS
    AWS_REGION: str = "us-east-1"
    AWS_ACCESS_KEY_ID: Optional[str] = None
    AWS_SECRET_ACCESS_KEY: Optional[str] = None

    # Cognito (set in .env)
    COGNITO_USER_POOL_ID: Optional[str] = None
    COGNITO_APP_CLIENT_ID: Optional[str] = None
    COGNITO_APP_CLIENT_SECRET: Optional[str] = None
    COGNITO_REGION: Optional[str] = None

    # Bedrock (for AI pitch generation)
    BEDROCK_MODEL_ID: str = "anthropic.claude-3-sonnet-20240229-v1:0"
    BEDROCK_REGION: Optional[str] = None

    # SageMaker (optional - for custom ML endpoints)
    SAGEMAKER_PITCH_ENDPOINT: Optional[str] = None
    SAGEMAKER_REGION: Optional[str] = None

    # S3 (optional - uploads, exports)
    S3_BUCKET: Optional[str] = None
    S3_REGION: Optional[str] = None

    # Feature flags
    USE_COGNITO: bool = False  # If True, validate JWT via Cognito; else use own JWT
    ENABLE_BEDROCK: bool = True
    ENABLE_SAGEMAKER: bool = False

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors(cls, v):
        if isinstance(v, str):
            return [x.strip() for x in v.split(",") if x.strip()]
        return v if v is not None else ["http://localhost:3000"]


@lru_cache
def get_settings() -> Settings:
    return Settings()
