from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://naratika:naratika_secret@postgres:5432/naratika"
    jwt_secret: str = "naratika-jwt-secret-change-in-prod"
    running_in_docker: bool | None = None
    enable_demo_seeder: bool = True

    model_config = {"env_prefix": "", "case_sensitive": False}


settings = Settings()
