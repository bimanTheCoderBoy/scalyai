from __future__ import annotations

import asyncio
import time
from pathlib import PurePosixPath
from typing import BinaryIO

import cloudinary
import cloudinary.api
import cloudinary.uploader
import cloudinary.utils

from shared.infrastructure.storage.errors import StorageOperationError
from shared.infrastructure.storage.protocol import IFileStorageClient
from shared.infrastructure.storage.types import (
    DirectUploadCredentials,
    StoredObjectMetadata,
)


class CloudinaryStorageClient(IFileStorageClient):
    def __init__(
        self,
        *,
        cloud_name: str,
        api_key: str,
        api_secret: str,
        folder_prefix: str,
        delivery_type: str,
        resource_type: str,
        direct_upload_url: str,
    ) -> None:
        if not cloud_name or not api_key or not api_secret or not direct_upload_url or not delivery_type or not resource_type:
            raise StorageOperationError(
                "Cloudinary cloud_name, api_key, api_secret, delivery_type, and resource_type are required",
                operation="configure",
            )

        self._cloud_name = cloud_name
        self._api_key = api_key
        self._api_secret = api_secret
        self._folder_prefix = folder_prefix.strip("/")
        self._direct_upload_url = direct_upload_url
        self._delivery_type = delivery_type
        self._resource_type = resource_type
        cloudinary.config(
            cloud_name=cloud_name,
            api_key=api_key,
            api_secret=api_secret,
            secure=True,
        )

    def prepare_upload(
        self,
        *,
        object_key: str,
        content_type: str,
        max_size_bytes: int | None = None,
        slot_id: str | None = None,
    ) -> DirectUploadCredentials:
        del content_type, max_size_bytes, slot_id

        public_id = self._to_public_id(object_key)
        timestamp = int(time.time())
        params_to_sign: dict[str, str | int] = {
            "timestamp": timestamp,
            "public_id": public_id,
            "type": self._delivery_type,
        }
        signature = cloudinary.utils.api_sign_request(
            params_to_sign, self._api_secret
        )

        fields = {
            "timestamp": str(timestamp),
            "public_id": public_id,
            "type": self._delivery_type,
            "api_key": self._api_key,
            "signature": signature,
        }

        return DirectUploadCredentials(
            upload_url=self._direct_upload_url,
            fields=fields,
            http_method="POST",
        )

    async def delete(self, *, object_key: str) -> None:
        public_id = self._to_public_id(object_key)

        def _destroy() -> dict:
            return cloudinary.uploader.destroy(
                public_id,
                resource_type=self._resource_type,
                type=self._delivery_type,
            )

        try:
            result = await asyncio.to_thread(_destroy)
        except Exception as exc:
            raise StorageOperationError(
                "Failed to delete object from Cloudinary",
                operation="delete",
                object_key=object_key,
            ) from exc

        if result.get("result") not in ("ok", "not found"):
            raise StorageOperationError(
                "Unexpected Cloudinary delete response",
                operation="delete",
                object_key=object_key,
            )

    async def verify_object(
        self,
        *,
        object_key: str,
        expected_size_bytes: int | None = None,
        expected_content_type: str | None = None,
    ) -> StoredObjectMetadata:
        del expected_content_type

        public_id = self._to_public_id(object_key)

        def _resource() -> dict:
            return cloudinary.api.resource(
                public_id,
                resource_type=self._resource_type,
                type=self._delivery_type,
            )

        try:
            resource = await asyncio.to_thread(_resource)
        except Exception as exc:
            if "NotFound" in type(exc).__name__ or "404" in str(exc):
                return StoredObjectMetadata(exists=False, size_bytes=0)
            raise StorageOperationError(
                "Failed to verify object in Cloudinary",
                operation="verify_object",
                object_key=object_key,
            ) from exc

        size_bytes = int(resource.get("bytes", 0))
        if expected_size_bytes is not None and size_bytes != expected_size_bytes:
            raise StorageOperationError(
                "Stored object size does not match expected size",
                operation="verify_object",
                object_key=object_key,
            )

        return StoredObjectMetadata(
            exists=True,
            size_bytes=size_bytes,
            content_type=resource.get("format"),
        )

    async def transfer_slot(
        self,
        *,
        object_key: str,
        data: BinaryIO | None,
        content_type: str,
        expected_size_bytes: int,
        max_size_bytes: int,
    ) -> None:
        del data, content_type, max_size_bytes

        metadata = await self.verify_object(
            object_key=object_key,
            expected_size_bytes=expected_size_bytes,
        )
        if not metadata.exists:
            raise StorageOperationError(
                "Object not found in Cloudinary; upload may not have completed",
                operation="transfer_slot",
                object_key=object_key,
            )

    def resolve_access_url(self, *, object_key: str) -> str:
        public_id = self._to_public_id(object_key)
        url, _ = cloudinary.utils.cloudinary_url(
            public_id,
            resource_type=self._resource_type,
            type=self._delivery_type,
            sign_url=True,
            secure=True,
        )
        if not url:
            raise StorageOperationError(
                "Failed to resolve Cloudinary access URL",
                operation="resolve_access_url",
                object_key=object_key,
            )
        return url

    def _to_public_id(self, object_key: str) -> str:
        self._validate_object_key(object_key)
        # Raw assets must include the file extension in public_id (Cloudinary requirement).
        return f"{self._folder_prefix}/{object_key}"

    @staticmethod
    def _validate_object_key(object_key: str) -> None:
        if not object_key:
            raise StorageOperationError(
                "Object key is required",
                operation="validate_key",
            )
        if "\0" in object_key:
            raise StorageOperationError(
                "Object key contains invalid characters",
                operation="validate_key",
                object_key=object_key,
            )
        if object_key.startswith(("/", "\\")):
            raise StorageOperationError(
                "Object key must be relative",
                operation="validate_key",
                object_key=object_key,
            )
        if ".." in PurePosixPath(object_key).parts:
            raise StorageOperationError(
                "Object key must not contain parent directory segments",
                operation="validate_key",
                object_key=object_key,
            )