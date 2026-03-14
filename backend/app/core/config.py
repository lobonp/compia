from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    HASHING_ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int
    UPLOAD_DIR: str = "uploads/"

    EMAIL_HOST: str = "smtp.gmail.com"
    EMAIL_PORT: int = 587
    EMAIL_USER: str
    EMAIL_PASSWORD: str
    EMAIL_ENABLED: bool = True
    EMAIL_PROVIDER: str = "smtp"  # smtp | resend
    RESEND_API_KEY: str = ""
    RESEND_FROM: str = ""

    API_BASE: str
    AUTH_BASE: str
    CART_BASE: str
    ORDER_BASE: str
    SHIPPING_BASE: str

    class Config:
        env_file = ".env"

settings = Settings()
