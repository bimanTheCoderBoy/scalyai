from collections.abc import AsyncIterator

from redis.asyncio import Redis

from modules.notification.application.notification_pubsub_service import (
    NotificationPubsubService,
)
from modules.notification.domain.entity import NotificationChannel
from shared.logger import get_scaly_logger

logger = get_scaly_logger(name=__name__)


class NotificationSseStreamService:
    def __init__(self, redis: Redis) -> None:
        self._redis = redis

    async def stream_events(
        self, user_id: int, channel: NotificationChannel
    ) -> AsyncIterator[str]:
        redis_channel = NotificationPubsubService.build_key(user_id, channel)
        pubsub = self._redis.pubsub()
        try:
            await pubsub.subscribe(redis_channel)
            logger.info("SSE subscribed to Redis channel %s", redis_channel)
           
            async for message in pubsub.listen():
                if message["type"] != "message":
                    continue
                data = message["data"]
                if isinstance(data, bytes):
                    data = data.decode("utf-8")
                yield f"data: {data}\n\n"
        finally:
            try:
                await pubsub.unsubscribe(redis_channel)
            except Exception as e:
                logger.warning("Failed to unsubscribe from %s: %s", redis_channel, e)
            await pubsub.aclose()
