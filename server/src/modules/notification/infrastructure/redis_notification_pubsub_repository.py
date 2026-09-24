from redis.asyncio import Redis, RedisError

from modules.notification.domain.exceptions import NotificationPubsubPublishError
from modules.notification.domain.repository_interface import INotificationPubsubRepository
from shared.logger import get_scaly_logger

logger = get_scaly_logger(name=__name__)


class RedisNotificationPubsubRepository(INotificationPubsubRepository):
    def __init__(self, redis: Redis) -> None:
        self._redis = redis

    async def publish(self, channel: str, message: str) -> None:
        try:
            subscribers = int(await self._redis.publish(channel, message))
            logger.info(
                "Redis PUBLISH channel=%s subscribers=%s",
                channel,
                subscribers,
            )
            if subscribers == 0:
                logger.warning(
                    "No SSE clients subscribed to %s at publish time "
                    "(Redis pub/sub does not replay; connect stream before inject).",
                    channel,
                )
        except RedisError as e:
            logger.error("RedisError while publishing notification: %s", e)
            raise NotificationPubsubPublishError(message=str(e))
