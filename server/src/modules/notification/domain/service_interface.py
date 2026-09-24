from abc import ABC, abstractmethod

from modules.notification.application.dtos import NotificationResponseSchema, RenderedNotificationDraft
from modules.notification.domain.entity import NotificationChannel





class IPushNotification(ABC):
    @property
    @abstractmethod
    def channel(self) -> NotificationChannel:
        pass

    @property
    @abstractmethod
    def need_pubsub(self) -> bool:
        pass

    @abstractmethod
    async def push(self, notification: RenderedNotificationDraft) -> RenderedNotificationDraft | NotificationResponseSchema:
        pass




