import os

from dotenv import load_dotenv

load_dotenv()


class DatabaseConfig:
    def __init__(self):
        self.DATABASE_URL = os.getenv("DATABASE_URL", "")


class RedisConfig:
    def __init__(self) -> None:
        self.REDIS_URL = os.getenv("REDIS_URL", "").strip()


class ClerkConfig:
    def __init__(self) -> None:
        self.CLERK_ISSUER = os.getenv("CLERK_ISSUER", "")
        self.CLERK_WEBHOOK_SECRET = os.getenv("CLERK_WEBHOOK_SECRET", "")
        self.CLERK_PUBLIC_KEY_URL = f"{self.CLERK_ISSUER}/.well-known/jwks.json"


class SecurityConfig:
    def __init__(self) -> None:
        self.PRIVATE_PATHS = {
            "/api/v1/me",
            "/api/v1/business",
            "/api/v1/notifications",
            "/api/v1/invitations",
        }


class TaskIQConfig:
    def __init__(self, redis_url: str = "") -> None:
        fallback = redis_url or os.getenv("REDIS_URL", "").strip()
        self.TASKIQ_BROKER_URL = (
            os.getenv("TASKIQ_BROKER_URL", "").strip() or fallback
        )
        self.TASKIQ_RESULT_BACKEND = (
            os.getenv("TASKIQ_RESULT_BACKEND", "").strip() or fallback
        )
        self.TASKIQ_BACKEND_TTL = int(os.getenv("TASKIQ_BACKEND_TTL", "3600"))


class CloudinaryConfig:
    def __init__(self) -> None:
        self.CLOUDINARY_CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME", "")
        self.CLOUDINARY_API_KEY = os.getenv("CLOUDINARY_API_KEY", "")
        self.CLOUDINARY_API_SECRET = os.getenv("CLOUDINARY_API_SECRET", "")
        self.CLOUDINARY_FOLDER_PREFIX = os.getenv(
            "CLOUDINARY_FOLDER_PREFIX", "scaly_ai/business_docs"
        )
        self.CLOUDINARY_API_BASE = os.getenv(
            "CLOUDINARY_API_BASE", "https://api.cloudinary.com/v1_1"
        ).rstrip("/")
        self.CLOUDINARY_UPLOAD_RESOURCE_TYPE = os.getenv(
            "CLOUDINARY_UPLOAD_RESOURCE_TYPE", "raw"
        )
        self.CLOUDINARY_DELIVERY_TYPE = os.getenv(
            "CLOUDINARY_DELIVERY_TYPE", "authenticated"
        )

    def direct_upload_url(self) -> str:
        if not self.CLOUDINARY_CLOUD_NAME:
            return ""
        return (
            f"{self.CLOUDINARY_API_BASE}/"
            f"{self.CLOUDINARY_CLOUD_NAME}/"
            f"{self.CLOUDINARY_UPLOAD_RESOURCE_TYPE}/upload"
        )


class StorageConfig:
    def __init__(self) -> None:
        self.FILE_STORAGE_ROOT = os.getenv("FILE_STORAGE_ROOT", "storage")
        self.APP_BASE_URL = os.getenv("APP_BASE_URL", "http://localhost:8000")
        self.UPLOAD_SESSION_TTL_SECONDS = int(
            os.getenv("UPLOAD_SESSION_TTL_SECONDS", "900")
        )
        self.MAX_FILES_PER_UPLOAD_SESSION = int(
            os.getenv("MAX_FILES_PER_UPLOAD_SESSION", "10")
        )
        raw_type = os.getenv("STORAGE_INFRASTRUCTURE_TYPE", "local")
        self.STORAGE_INFRASTRUCTURE_TYPE = raw_type.split("#", 1)[0].strip().lower()


database_config = DatabaseConfig()
redis_config = RedisConfig()
clerk_config = ClerkConfig()
security_config = SecurityConfig()
taskiq_config = TaskIQConfig(redis_url=redis_config.REDIS_URL)
cloudinary_config = CloudinaryConfig()
storage_config = StorageConfig()