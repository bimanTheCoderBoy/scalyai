from modules.notification.domain.entity import NotificationChannel, NotificationType


class NotificationPreferenceService:
    async def get_channels(
        self,
        user_id: int,
        notification_type: NotificationType,
    ) -> list[NotificationChannel]:
        # FIXME: Implement this when we have other channels
        return [NotificationChannel.IN_APP]
