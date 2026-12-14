from typing import List
from modules.business.application.dtos import BusinessDocumentResponseDTO
from modules.business.application.member_service import BusinessMemberService
from modules.business.domain.entities import BusinessDocument
from modules.business.domain.exceptions import (
    BusinessDocumentAccessDeniedException,
    BusinessDocumentNotFoundException,
    BusinessDocumentStorageFailedException,
    YouAreNotAllowedToAccessThisBusiness,
    BusinessMemberNotFoundException,
)
from modules.business.domain.repository_interface import IBusinessDocumentRepository
from shared.infrastructure.storage.errors import StorageOperationError
from shared.infrastructure.storage.protocol import IFileStorageClient
from shared.logger import get_scaly_logger

logger = get_scaly_logger(name=__name__)


class BusinessDocumentService:
    def __init__(
        self,
        *,
        document_repo: IBusinessDocumentRepository,
        storage_client: IFileStorageClient,
        business_member_service: BusinessMemberService,
    ) -> None:
        self._document_repo = document_repo
        self._storage_client = storage_client
        self._business_member_service = business_member_service

    async def get_by_user_business(
        self, user_id: int, business_id: int
    ) -> List[BusinessDocumentResponseDTO]:
        is_member = await self._business_member_service.is_user_a_member_of_business(business_id, user_id)
        if not is_member:
            raise BusinessMemberNotFoundException()
        documents = await self._document_repo.get_by_user_business(business_id)
        if len(documents) == 0:
            raise BusinessDocumentNotFoundException()
        return [self.to_response_dto(document) for document in documents]

    async def get_for_user(
        self, document_id: int, user_id: int
    ) -> BusinessDocumentResponseDTO:
        document = await self._document_repo.get_by_id(document_id)
        if document is None:
            raise BusinessDocumentNotFoundException()
        if document.user_id != user_id:
            raise BusinessDocumentAccessDeniedException()
        return self.to_response_dto(document)

    async def delete_document(
        self, document_id: int, acting_user_id: int
    ) -> BusinessDocumentResponseDTO:
        document = await self._document_repo.get_by_id(document_id)
        if document is None:
            raise BusinessDocumentNotFoundException()

        if not await self._business_member_service.have_user_access_to_update_or_delete_business(
            document.business_id, acting_user_id
        ):
            raise YouAreNotAllowedToAccessThisBusiness()

        response = self.to_response_dto(document)

        try:
            await self._storage_client.delete(object_key=document.storage_public_id)
        except StorageOperationError as exc:
            logger.error(
                "Storage error deleting business document %s (key=%s): %s",
                document_id,
                document.storage_public_id,
                exc,
            )
            raise BusinessDocumentStorageFailedException(
                message="Failed to delete stored file"
            ) from exc

        await self._document_repo.delete(document)
        return response

    @staticmethod
    def to_response_dto(document: BusinessDocument) -> BusinessDocumentResponseDTO:
        return BusinessDocumentResponseDTO(
            document_id=document.id,
            storage_public_id=document.storage_public_id,
            file_url=document.file_url,
            original_filename=document.original_filename,
        )