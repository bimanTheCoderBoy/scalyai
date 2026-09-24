from typing import Annotated

from pydantic import ValidationError
from taskiq import TaskiqDepends

from config.taskiq import broker
from container.worker.dependencies import get_notification_worker_uow
from container.worker.notification_worker_uow import NotificationWorkerUnitOfWork
from modules.notification.application.dtos import NotificationJobPayload
from modules.notification.domain.exceptions import (
    NotificationChannelNotSupportedError,
    NotificationCreationFailedException,
    NotificationPubsubPublishError,
    NotificationTemplateValidationError,
    NotificationTypeNotSupportedError,
)
from shared.logger import get_scaly_logger

logger = get_scaly_logger(name=__name__)


@broker.task(
    task_name="tasks.process_notification",
    queue_name="notifications",
    retry_on_error=True,
    max_retries=5,
)
async def process_notification_task(
    payload: dict,
    uow: Annotated[NotificationWorkerUnitOfWork, TaskiqDepends(get_notification_worker_uow)],
) -> None:
    try:
        job = NotificationJobPayload.model_validate(payload)
    except ValidationError as exc:
        logger.error("Invalid notification job payload: %s", exc)
        return

    try:
        await uow.notification_usecase_service.process(job)
    except NotificationPubsubPublishError as exc:
        # DB already committed; do not rollback or retry (retry would duplicate rows).
        logger.error("Failed to publish notification to pubsub: %s", exc)
        return
    except (
        NotificationTemplateValidationError,
        NotificationTypeNotSupportedError,
        NotificationChannelNotSupportedError,
        NotificationCreationFailedException,
    ) as exc:
        await uow.rollback()
        logger.error("Failed to process notification job (no retry): %s", exc)
        return
    except Exception as exc:
        # Transient DB/network errors before a successful commit: rollback and retry.
        await uow.rollback()
        logger.error("Failed to process notification job (will retry): %s", exc)
        raise exc
