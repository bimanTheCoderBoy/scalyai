from typing import AsyncGenerator

from config.redis import get_redis
from container.worker.notification_worker_uow import NotificationWorkerUnitOfWork
from container.worker.webhook_worker_uow import WebhookWorkerUnitOfWork


async def get_notification_worker_uow() -> AsyncGenerator[
    NotificationWorkerUnitOfWork, None
]:
    async with NotificationWorkerUnitOfWork(redis=get_redis()) as uow:
        yield uow


async def get_webhook_worker_uow() -> AsyncGenerator[WebhookWorkerUnitOfWork, None]:
    async with WebhookWorkerUnitOfWork() as uow:
        yield uow
