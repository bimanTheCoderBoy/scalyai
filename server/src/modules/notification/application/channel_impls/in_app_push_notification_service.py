from modules.notification.application.dtos import NotificationResponseSchema, RenderedNotificationDraft
from modules.notification.domain.entity import Notification, NotificationChannel
from modules.notification.domain.repository_interface import IInAppNotificationCreateRepository
from modules.notification.domain.service_interface import IPushNotification


class InAppPushNotificationService(IPushNotification):
    def __init__(self, in_app_notification_create_repo: IInAppNotificationCreateRepository) -> None:
        self.in_app_notification_create_repo = in_app_notification_create_repo

    @property
    def channel(self) -> NotificationChannel:
        return NotificationChannel.IN_APP

    @property
    def need_pubsub(self) -> bool:
        return True

    async def push(self, notification: RenderedNotificationDraft) -> NotificationResponseSchema:
        entity = Notification(
            user_id=notification.user_id,
            title=notification.title,
            message=notification.message,
            type=notification.type,
            extra_data=notification.extra_data or {},
        )
        entity = await self.in_app_notification_create_repo.create_notification(entity)
        return NotificationResponseSchema.model_validate(entity)
