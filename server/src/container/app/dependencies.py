from config.redis import get_redis, get_redis_sse
from container.app.infrastructure_uow import InfrastructureUnitOfWork
from container.app.webhook_uow import WebhookUnitOfWork
from modules.notification.application.notification_sse_stream_service import (
    NotificationSseStreamService,
)


def get_webhook_uow() -> WebhookUnitOfWork:
    return WebhookUnitOfWork(redis=get_redis())


def get_uow() -> InfrastructureUnitOfWork:
    return InfrastructureUnitOfWork()


def get_notification_sse_stream_service() -> NotificationSseStreamService:
    return NotificationSseStreamService(redis=get_redis_sse())
