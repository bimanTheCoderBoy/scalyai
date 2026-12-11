from datetime import datetime, timezone

from modules.notification.application.dtos import (
    NotificationResponseSchema,
    RenderedNotificationDraft,
)
from modules.notification.domain.entity import NotificationChannel
from modules.notification.domain.repository_interface import (
    INotificationPubsubRepository
)


class NotificationPubsubService:
    KEY_PREFIX = "NOTIFICATION"

    def __init__(
        self,
        pubsub_repository: INotificationPubsubRepository,
    ) -> None:
        self._pubsub_repository = pubsub_repository
       
    @classmethod
    def build_key(cls, user_id: int, channel: NotificationChannel) -> str:
        return f"{cls.KEY_PREFIX}:{user_id}:{channel.value}"

    

    def to_response_schema(
        self,
        channel: NotificationChannel,
        draft: RenderedNotificationDraft | NotificationResponseSchema,
    ) -> NotificationResponseSchema:
        if isinstance(draft, NotificationResponseSchema):
            return draft

        now = datetime.now(timezone.utc)
        return NotificationResponseSchema(
            user_id=draft.user_id,
            title=draft.title,
            message=draft.message,
            type=draft.type,
            extra_data=draft.extra_data,
            id=-1,
            created_at=now,
            updated_at=now,
            is_read=False,
        )

    async def publish(
        self,
        channel: NotificationChannel,
        draft: RenderedNotificationDraft | NotificationResponseSchema,
    ) -> None:
        payload = self.to_response_schema(channel, draft)
        redis_channel = self.build_key(payload.user_id, channel)
        await self._pubsub_repository.publish(
            redis_channel, payload.model_dump_json()
        )
