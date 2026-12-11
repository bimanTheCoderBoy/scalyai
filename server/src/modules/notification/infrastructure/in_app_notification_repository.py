from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from modules.notification.domain.entity import Notification
from modules.notification.domain.exceptions import NotificationCreationFailedException, InAppNotificationReadFailedException
from modules.notification.domain.repository_interface import (
    IInAppNotificationCreateRepository,
    IInAppNotificationGetRepository,
)
from shared.logger import get_scaly_logger
from sqlalchemy import func
logger = get_scaly_logger(name=__name__)


class InAppNotificationRepository(IInAppNotificationCreateRepository, IInAppNotificationGetRepository):
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_notification(self, notification: Notification) -> Notification:
        try:
            self.db.add(notification)
            await self.db.flush()
            await self.db.refresh(notification)
            return notification
        except IntegrityError as e:
            logger.error(f"IntegrityError while creating notification: {e}")
            raise NotificationCreationFailedException()

    async def get_notifications(self, user_id: int, limit: int, offset: int) -> list[Notification]:
        stmt = select(Notification).where(Notification.user_id == user_id).order_by(Notification.created_at.desc()).limit(limit).offset(offset)
        result = await self.db.execute(stmt)
        return list(result.scalars().all())
    
    async def read_all_notifications(self, user_id: int) -> bool:
        try:
            stmt = update(Notification).where(Notification.user_id == user_id).where(Notification.is_read == False).values(is_read=True)
            result = await self.db.execute(stmt)
            return result.rowcount > 0
        except IntegrityError as e:
            logger.error(f"IntegrityError while reading all notifications: {e}")
            raise InAppNotificationReadFailedException()
    
    async def unread_notification_count(self, user_id: int) -> int:
        stmt = select(func.count(Notification.id)).where(Notification.user_id == user_id).where(Notification.is_read == False)
        result = await self.db.execute(stmt)
        return result.scalar_one()