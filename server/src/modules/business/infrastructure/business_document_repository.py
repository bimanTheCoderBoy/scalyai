from typing import Optional, List

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from modules.business.domain.entities import BusinessDocument
from modules.business.domain.exceptions import BusinessDocumentNotFoundException
from modules.business.domain.repository_interface import IBusinessDocumentRepository
from shared.logger import get_scaly_logger

logger = get_scaly_logger(name=__name__)


class BusinessDocumentRepository(IBusinessDocumentRepository):
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def create(self, document: BusinessDocument) -> BusinessDocument:
        try:
            self.db.add(document)
            await self.db.flush()
            await self.db.refresh(document)
            return document
        except IntegrityError as exc:
            logger.error(f"IntegrityError while creating business document: {exc}")
            raise

    async def get_by_id(self, document_id: int) -> Optional[BusinessDocument]:
        stmt = select(BusinessDocument).where(BusinessDocument.id == document_id)
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_id_for_user(
        self, document_id: int, user_id: int
    ) -> Optional[BusinessDocument]:
        stmt = select(BusinessDocument).where(
            BusinessDocument.id == document_id,
            BusinessDocument.user_id == user_id,
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_user_business(self, user_id: int, business_id: int) -> List[BusinessDocument]:
        stmt = select(BusinessDocument).where(
            BusinessDocument.user_id == user_id,
            BusinessDocument.business_id == business_id,
        )
        result = await self.db.execute(stmt)
        # return result.scalar_one_or_none()
        return result.scalars().all()

    async def list_by_storage_public_ids_for_user(
        self, user_id: int, storage_public_ids: list[str]
    ) -> list[BusinessDocument]:
        if not storage_public_ids:
            return []

        stmt = select(BusinessDocument).where(
            BusinessDocument.user_id == user_id,
            BusinessDocument.storage_public_id.in_(storage_public_ids),
        )
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def delete(self, document: BusinessDocument) -> None:
        await self.db.delete(document)
        await self.db.flush()

    async def get_by_storage_public_id(
        self, storage_public_id: str
    ) -> Optional[BusinessDocument]:
        stmt = select(BusinessDocument).where(
            BusinessDocument.storage_public_id == storage_public_id
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()