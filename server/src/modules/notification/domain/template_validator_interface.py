from abc import ABC, abstractmethod
from typing import Any

from modules.notification.application.dtos import NotificationMessageTemplate
from modules.notification.domain.entity import NotificationType


class INotificationTemplateValidator(ABC):
    @property
    @abstractmethod
    def notification_type(self) -> NotificationType:
        pass

    @abstractmethod
    def validate(self, template_context: dict[str, Any]) -> dict[str, Any]:
        pass

    @abstractmethod
    def template(self) -> NotificationMessageTemplate:
        pass
