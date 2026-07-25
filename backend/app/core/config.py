from pydantic_settings import BaseSettings
from functools import lru_cache
import os

class Settings(BaseSettings):
    gemini_api_key: str = ""
    encryption_key: str = ""
    upload_dir: str = "./uploads"
    max_file_size_mb: int = 100
    allowed_origins: str = "http://localhost:5173,http://localhost:3000"

    class Config:
        env_file = ".env"

@lru_cache()
def get_settings():
    return Settings()