from typing import List

from pydantic import ValidationError

from modules.notification.application.dtos import (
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
        self, user_id: int, limit: int = 50, offset: int = 0
    ) -> List[NotificationResponseSchema]:
        notifications = await self.in_app_notification_get_repo.get_notifications(
            user_id=user_id, limit=limit, offset=offset
        )
        try:
            return [
                NotificationResponseSchema.model_validate(n) for n in notifications
            ]
        except ValidationError as e:
            logger.error(f"Error getting notifications: {e}")
            raise InAppNotificationGetFailedException()
