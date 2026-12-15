from pathlib import Path

from config.settings import cloudinary_config, storage_config
from shared.infrastructure.storage.clients.cloudinary_client import (
    CloudinaryStorageClient,
)
from shared.infrastructure.storage.clients.local_file_client import (
    LocalFileStorageClient,
)
from shared.infrastructure.storage.errors import StorageOperationError
from shared.infrastructure.storage.protocol import IFileStorageClient

_SUPPORTED_STORAGE_TYPES = frozenset({"local", "cloudinary"})


def build_local_file_storage_client() -> LocalFileStorageClient:
    return LocalFileStorageClient(
        root_path=Path(storage_config.FILE_STORAGE_ROOT),
        app_base_url=storage_config.APP_BASE_URL,
    )


def build_cloudinary_storage_client() -> CloudinaryStorageClient:
    upload_url = cloudinary_config.direct_upload_url()
    if not upload_url:
        raise StorageOperationError(
            "Cloudinary direct upload URL is not configured",
            operation="configure",
        )
    return CloudinaryStorageClient(
        cloud_name=cloudinary_config.CLOUDINARY_CLOUD_NAME,
        api_key=cloudinary_config.CLOUDINARY_API_KEY,
        api_secret=cloudinary_config.CLOUDINARY_API_SECRET,
        folder_prefix=cloudinary_config.CLOUDINARY_FOLDER_PREFIX,
        delivery_type=cloudinary_config.CLOUDINARY_DELIVERY_TYPE,
        resource_type=cloudinary_config.CLOUDINARY_UPLOAD_RESOURCE_TYPE,
        direct_upload_url=upload_url,
    )


def build_file_storage_client() -> IFileStorageClient:
    storage_type = storage_config.STORAGE_INFRASTRUCTURE_TYPE
    if storage_type not in _SUPPORTED_STORAGE_TYPES:
        raise StorageOperationError(
            f"Unsupported STORAGE_INFRASTRUCTURE_TYPE: {storage_type!r} "
            f"(expected one of: {sorted(_SUPPORTED_STORAGE_TYPES)})",
            operation="configure",
        )
    if storage_type == "cloudinary":
        return build_cloudinary_storage_client()
    return build_local_file_storage_client()