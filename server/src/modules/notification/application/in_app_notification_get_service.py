from typing import List

from pydantic import ValidationError

from modules.notification.application.dtos import (
    GetNotificationsResponseDTO,
    NotificationResponseSchema,
)
from modules.notification.domain.exceptions import (
    InAppNotificationGetFailedException,
)
from modules.notification.domain.repository_interface import IInAppNotificationGetRepository
from shared.logger import get_scaly_logger

logger = get_scaly_logger(name=__name__)


class InAppNotificationGetService:
    def __init__(self, in_app_notification_get_repo: IInAppNotificationGetRepository):
        self.in_app_notification_get_repo = in_app_notification_get_repo

    async def get_notifications(
        self, user_id: int, limit: int = 10, offset: int = 0
    ) -> GetNotificationsResponseDTO:
        notifications = await self.in_app_notification_get_repo.get_notifications(
            user_id=user_id, limit=limit, offset=offset
        )
        unread_notification_count = await self.in_app_notification_get_repo.unread_notification_count(user_id=user_id)
        try:
            notifications_response = [
                NotificationResponseSchema.model_validate(n) for n in notifications
            ]
            return GetNotificationsResponseDTO(notifications=notifications_response, unread_notification_count=unread_notification_count)
        except ValidationError as e:
            logger.error(f"Error getting notifications: {e}")
            raise InAppNotificationGetFailedException()

    async def read_all_notifications(self, user_id: int):
       return await self.in_app_notification_get_repo.read_all_notifications(user_id=user_id)