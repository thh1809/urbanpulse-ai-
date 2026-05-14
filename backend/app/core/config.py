import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "F&B Location Intelligence"
    DATABASE_URL: str = "postgresql://user:password@127.0.0.1:5433/fb_locations"
    # Additional configurations can go here

    class Config:
        env_file = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env")

settings = Settings()
