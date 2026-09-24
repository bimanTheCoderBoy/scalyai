from abc import ABC, abstractmethod

from modules.notification.domain.entity import Notification


class IInAppNotificationCreateRepository(ABC):
    @abstractmethod
    async def create_notification(self, notification: Notification) -> Notification:
        pass


class IInAppNotificationGetRepository(ABC):
    @abstractmethod
    async def get_notifications(self, user_id: int) -> list[Notification]:
        pass


class INotificationPubsubRepository(ABC):
    @abstractmethod
    async def publish(self, channel: str, message: str) -> None:
        pass
