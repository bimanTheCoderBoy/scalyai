from __future__ import annotations

import io
from pathlib import Path
from unittest.mock import patch

import cloudinary.utils
import pytest

from shared.infrastructure.storage.clients.cloudinary_client import (
    CloudinaryStorageClient,
)
from shared.infrastructure.storage.clients.local_file_client import (
    LocalFileStorageClient,
)
from shared.infrastructure.storage.errors import StorageOperationError
from shared.infrastructure.storage.types import StoredObjectMetadata

_PDF = b"%PDF-1.4 minimal\n"


@pytest.fixture
def local_client(tmp_path: Path) -> LocalFileStorageClient:
    return LocalFileStorageClient(
        root_path=tmp_path,
        app_base_url="http://test",
    )


@pytest.mark.asyncio
async def test_local_transfer_slot_writes_and_verifies(local_client: LocalFileStorageClient) -> None:
    key = "uploads/1/uuid/slot.pdf"
    body = _PDF + b"x" * 100
    size = len(body)

    await local_client.transfer_slot(
        object_key=key,
        data=io.BytesIO(body),
        content_type="application/pdf",
        expected_size_bytes=size,
        max_size_bytes=size + 10,
    )

    meta = await local_client.verify_object(
        object_key=key,
        expected_size_bytes=size,
        expected_content_type="application/pdf",
    )
    assert meta.exists
    assert meta.size_bytes == size


@pytest.mark.asyncio
async def test_local_transfer_slot_requires_data(local_client: LocalFileStorageClient) -> None:
    with pytest.raises(StorageOperationError) as exc:
        await local_client.transfer_slot(
            object_key="uploads/1/uuid/slot.pdf",
            data=None,
            content_type="application/pdf",
            expected_size_bytes=10,
            max_size_bytes=100,
        )
    assert exc.value.operation == "transfer_slot"


@pytest.fixture
def cloudinary_client() -> CloudinaryStorageClient:
    return CloudinaryStorageClient(
        cloud_name="test",
        api_key="key",
        api_secret="secret",
        folder_prefix="prefix",
        delivery_type="authenticated",
        resource_type="raw",
        direct_upload_url="https://api.cloudinary.com/v1_1/test/raw/upload",
    )


@pytest.mark.asyncio
async def test_cloudinary_transfer_slot_verifies_only(
    cloudinary_client: CloudinaryStorageClient,
) -> None:
    key = "uploads/1/uuid/slot.pdf"

    with patch.object(
        cloudinary_client,
        "verify_object",
        return_value=StoredObjectMetadata(exists=True, size_bytes=42),
    ) as verify:
        await cloudinary_client.transfer_slot(
            object_key=key,
            data=None,
            content_type="application/pdf",
            expected_size_bytes=42,
            max_size_bytes=100,
        )
    verify.assert_awaited_once()


@pytest.mark.asyncio
async def test_cloudinary_transfer_slot_fails_when_missing(
    cloudinary_client: CloudinaryStorageClient,
) -> None:
    with patch.object(
        cloudinary_client,
        "verify_object",
        return_value=StoredObjectMetadata(exists=False, size_bytes=0),
    ):
        with pytest.raises(StorageOperationError) as exc:
            await cloudinary_client.transfer_slot(
                object_key="uploads/1/uuid/slot.pdf",
                data=None,
                content_type="application/pdf",
                expected_size_bytes=10,
                max_size_bytes=100,
            )
    assert exc.value.operation == "transfer_slot"


def test_cloudinary_prepare_upload_public_id_includes_pdf_extension(
    cloudinary_client: CloudinaryStorageClient,
) -> None:
    creds = cloudinary_client.prepare_upload(
        object_key="uploads/1/u/s.pdf",
        content_type="application/pdf",
    )
    assert creds.fields["public_id"] == "prefix/uploads/1/u/s.pdf"
    assert creds.fields["public_id"].count(".pdf") == 1


def test_cloudinary_prepare_upload_authenticated_signature(
    cloudinary_client: CloudinaryStorageClient,
) -> None:
    with patch("time.time", return_value=1_700_000_000.0):
        creds = cloudinary_client.prepare_upload(
            object_key="uploads/1/u/s.pdf",
            content_type="application/pdf",
        )

    assert creds.fields["type"] == "authenticated"
    expected_sig = cloudinary.utils.api_sign_request(
        {
            "timestamp": 1_700_000_000,
            "public_id": "prefix/uploads/1/u/s.pdf",
            "type": "authenticated",
        },
        "secret",
    )
    assert creds.fields["signature"] == expected_sig


@pytest.mark.asyncio
async def test_cloudinary_verify_object_uses_authenticated_raw_lookup(
    cloudinary_client: CloudinaryStorageClient,
) -> None:
    with patch(
        "cloudinary.api.resource",
        return_value={"bytes": 10, "format": "pdf"},
    ) as resource:
        meta = await cloudinary_client.verify_object(
            object_key="uploads/1/u/s.pdf",
            expected_size_bytes=10,
        )

    resource.assert_called_once_with(
        "prefix/uploads/1/u/s.pdf",
        resource_type="raw",
        type="authenticated",
    )
    assert meta.exists
    assert meta.size_bytes == 10


@pytest.mark.asyncio
async def test_cloudinary_delete_uses_authenticated_raw_destroy(
    cloudinary_client: CloudinaryStorageClient,
) -> None:
    with patch(
        "cloudinary.uploader.destroy",
        return_value={"result": "ok"},
    ) as destroy:
        await cloudinary_client.delete(object_key="uploads/1/u/s.pdf")

    destroy.assert_called_once_with(
        "prefix/uploads/1/u/s.pdf",
        resource_type="raw",
        type="authenticated",
    )


def test_cloudinary_resolve_access_url_authenticated_path(
    cloudinary_client: CloudinaryStorageClient,
) -> None:
    url = cloudinary_client.resolve_access_url(object_key="uploads/1/u/s.pdf")
    assert "/raw/authenticated/" in url