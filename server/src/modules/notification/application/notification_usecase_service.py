
from collections.abc import Awaitable, Callable

from modules.notification.application.dtos import (
    NotificationJobPayload,
    NotificationResponseSchema,
    RenderedNotificationDraft,
)

from modules.notification.application.notification_pubsub_service import (
    NotificationPubsubService,
)
from modules.notification.application.notification_template_registry import (
    NotificationTemplateRegistry,
)
from modules.notification.domain.entity import NotificationChannel
from modules.notification.domain.exceptions import NotificationChannelNotSupportedError, NotificationPubsubPublishError, NotificationTemplateValidationError
from modules.notification.application.notification_push_services_registry import NotificationPushServicesRegistry

from shared.logger import get_scaly_logger

logger = get_scaly_logger(name=__name__)

class NotificationUsecaseService:
    def __init__(
        self,
        template_registry: NotificationTemplateRegistry,
        push_services_registry: NotificationPushServicesRegistry,
        notification_pubsub_service: NotificationPubsubService,
        commit: Callable[[], Awaitable[None]],
    ) -> None:
        self.template_registry = template_registry
        self.push_services_registry = push_services_registry
        self.notification_pubsub_service = notification_pubsub_service
        self._commit = commit

    async def process(self, payload: NotificationJobPayload) -> None:
        template, context = self.template_registry.validate_and_get_template(
            payload.type, payload.template_context
        )

        try:
            title = template.title.format(**context)
            message = template.message.format(**context)
        except KeyError as exc:
            raise NotificationTemplateValidationError(
                message=f"Missing template context key: {exc}"
            ) from exc
        logger.info("Rendered notification draft: %s", context)
        draft = RenderedNotificationDraft(
            user_id=payload.user_id,
            type=payload.type,
            title=title,
            message=message,
            extra_data=context,
        )


        channel_service = self.push_services_registry.get_service(payload.channel)
        if channel_service is None:
            logger.warning("No channel service found for channel: %s", payload.channel)
            raise NotificationChannelNotSupportedError(message=f"Channel {payload.channel} not supported")
            
        pushed_notification:RenderedNotificationDraft | NotificationResponseSchema = await channel_service.push(draft)
        await self._commit()

        if channel_service.need_pubsub:
            try:
                await self.notification_pubsub_service.publish(payload.channel, pushed_notification)
            except Exception as exc:
                logger.error("Failed to publish notification to pubsub channel: %s", exc)
                raise NotificationPubsubPublishError(message=f"Failed to publish notification to pubsub channel: {exc}") from exc
            logger.info("Notification published to pubsub channel: %s", payload.channel)
        return pushed_notification
