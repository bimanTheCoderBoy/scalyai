from typing import List

from pydantic import ValidationError
from taskiq.exceptions import SendTaskError

from modules.notification.application.dtos import (
    NotificationEnqueueResult,
    NotificationJobEnqueuePayload,
    NotificationJobPayload,
)
from modules.notification.application.notification_preference_service import (
    NotificationPreferenceService,
)
from shared.logger import get_scaly_logger

logger = get_scaly_logger(name=__name__)


class NotificationInjectService:
    def __init__(self, preference_service: NotificationPreferenceService):
        self.preference_service = preference_service

    async def enqueue(
        self, payload: NotificationJobEnqueuePayload
    ) -> List[NotificationEnqueueResult]:
        from modules.notification.infrastructure.worker.notification_task import (
            process_notification_task,
        )

        try:
            enqueue_payload = NotificationJobEnqueuePayload.model_validate(payload)
        except ValidationError as exc:
            logger.error("Invalid notification enqueue payload: %s", exc)
            return [NotificationEnqueueResult(job_id=None, success=False, error="Invalid notification enqueue payload")]

        channels = await self.preference_service.get_channels(
            enqueue_payload.user_id, enqueue_payload.type
        )
        if not channels:
            return [NotificationEnqueueResult(job_id=None, success=False, error="No delivery channels found")]
         
        enqueue_data = enqueue_payload.model_dump(mode="json")
        results: List[NotificationEnqueueResult] = []
       
        for channel in channels:
            try:
                job = NotificationJobPayload.model_validate(
                    {**enqueue_data, "channel": channel}
                )
                task = await process_notification_task.kiq(job.model_dump(mode="json"))
                results.append(
                    NotificationEnqueueResult(job_id=task.task_id, success=True)
                )
            except ValidationError as exc:
                logger.error(
                    "Invalid notification job payload for channel %s: %s",
                    channel,
                    exc,
                )
                
                results.append(
                    NotificationEnqueueResult(job_id=None, success=False, error=f"Invalid notification job payload for channel {channel}")
                )
            except SendTaskError as exc:
                logger.error(
                    "Failed to enqueue notification job for channel %s: %s",
                    channel,
                    exc,
                )
                results.append(
                    NotificationEnqueueResult(job_id=None, success=False, error=f"Failed to enqueue notification job for channel {channel}: {exc}")
                )
            except Exception as exc:
                logger.error(
                    "Unexpected error enqueueing notification for channel %s: %s",
                    channel,
                    exc,
                )
                results.append(
                    NotificationEnqueueResult(job_id=None, success=False, error=f"Unexpected error enqueueing notification for channel {channel}: {exc}")
                )

        return results
