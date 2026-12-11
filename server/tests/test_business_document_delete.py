from __future__ import annotations

from unittest.mock import AsyncMock, MagicMock

import pytest

from modules.business.application.business_document_service import BusinessDocumentService
from modules.business.domain.exceptions import (
    BusinessDocumentNotFoundException,
    BusinessDocumentStorageFailedException,
    YouAreNotAllowedToAccessThisBusiness,
)
from shared.infrastructure.storage.errors import StorageOperationError


def _sample_document() -> MagicMock:
    doc = MagicMock()
    doc.id = 42
    doc.user_id = 10
    doc.business_id = 5
    doc.storage_public_id = "uploads/10/session/slot.pdf"
    doc.file_url = "https://example.com/file.pdf"
    doc.original_filename = "report.pdf"
    return doc


@pytest.fixture
def document_repo() -> MagicMock:
    repo = MagicMock()
    repo.get_by_id = AsyncMock()
    repo.delete = AsyncMock()
    return repo


@pytest.fixture
def storage_client() -> MagicMock:
    client = MagicMock()
    client.delete = AsyncMock()
    return client


@pytest.fixture
def business_member_service() -> MagicMock:
    service = MagicMock()
    service.have_user_access_to_update_or_delete_business = AsyncMock(return_value=True)
    return service


@pytest.fixture
def service(
    document_repo: MagicMock,
    storage_client: MagicMock,
    business_member_service: MagicMock,
) -> BusinessDocumentService:
    return BusinessDocumentService(
        document_repo=document_repo,
        storage_client=storage_client,
        business_member_service=business_member_service,
    )


@pytest.mark.asyncio
async def test_delete_not_found(
    service: BusinessDocumentService,
    document_repo: MagicMock,
    storage_client: MagicMock,
) -> None:
    document_repo.get_by_id.return_value = None

    with pytest.raises(BusinessDocumentNotFoundException):
        await service.delete_document(99, acting_user_id=1)

    storage_client.delete.assert_not_called()
    document_repo.delete.assert_not_called()


@pytest.mark.asyncio
async def test_delete_forbidden_not_admin(
    service: BusinessDocumentService,
    document_repo: MagicMock,
    storage_client: MagicMock,
    business_member_service: MagicMock,
) -> None:
    document_repo.get_by_id.return_value = _sample_document()
    business_member_service.have_user_access_to_update_or_delete_business.return_value = (
        False
    )

    with pytest.raises(YouAreNotAllowedToAccessThisBusiness):
        await service.delete_document(42, acting_user_id=1)

    storage_client.delete.assert_not_called()
    document_repo.delete.assert_not_called()


@pytest.mark.asyncio
async def test_delete_storage_failure(
    service: BusinessDocumentService,
    document_repo: MagicMock,
    storage_client: MagicMock,
) -> None:
    doc = _sample_document()
    document_repo.get_by_id.return_value = doc
    storage_client.delete.side_effect = StorageOperationError(
        "boom", operation="delete", object_key=doc.storage_public_id
    )

    with pytest.raises(BusinessDocumentStorageFailedException):
        await service.delete_document(42, acting_user_id=1)

    document_repo.delete.assert_not_called()


@pytest.mark.asyncio
async def test_delete_success(
    service: BusinessDocumentService,
    document_repo: MagicMock,
    storage_client: MagicMock,
    business_member_service: MagicMock,
) -> None:
    doc = _sample_document()
    document_repo.get_by_id.return_value = doc

    result = await service.delete_document(42, acting_user_id=1)

    business_member_service.have_user_access_to_update_or_delete_business.assert_awaited_once_with(
        doc.business_id, 1
    )
    storage_client.delete.assert_awaited_once_with(object_key=doc.storage_public_id)
    document_repo.delete.assert_awaited_once_with(doc)
    assert result.document_id == doc.id
    assert result.storage_public_id == doc.storage_public_id
    assert result.file_url == doc.file_url
    assert result.original_filename == doc.original_filename