from collections.abc import Iterable
from typing import Any
from pydantic import ValidationError

from modules.notification.application.dtos import NotificationMessageTemplate
from modules.notification.domain.entity import NotificationType
from modules.notification.domain.exceptions import (
    NotificationTemplateValidationError,
    NotificationTypeNotSupportedError,
)
from modules.notification.domain.template_validator_interface import (
    INotificationTemplateValidator,
)


class NotificationTemplateRegistry:
    def __init__(self, validators: Iterable[INotificationTemplateValidator]) -> None:
        self._validators = {v.notification_type: v for v in validators}

    def validate_and_get_template(
        self,
        notification_type: NotificationType,
        template_context: dict[str, Any],
    ) -> tuple[NotificationMessageTemplate, dict[str, Any]]:
        validator = self._validators.get(notification_type)
        if validator is None:
            raise NotificationTypeNotSupportedError(
                message=f"No template validator for notification type: {notification_type.value}"
            )

        try:
            normalized = validator.validate(template_context)
        except ValidationError as exc:
            raise NotificationTemplateValidationError(message=str(exc)) from exc

        return validator.template(), normalized
