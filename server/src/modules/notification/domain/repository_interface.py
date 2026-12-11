from abc import ABC, abstractmethod

from modules.notification.domain.entity import Notification


class IInAppNotificationCreateRepository(ABC):
    @abstractmethod
    async def create_notification(self, notification: Notification) -> Notification:
        pass


class IInAppNotificationGetRepository(ABC):
    @abstractmethod
    async def get_notifications(self, user_id: int, limit: int, offset: int) -> list[Notification]:
        pass
    
    @abstractmethod
    async def read_all_notifications(self, user_id: int) -> bool:
        pass
    
    @abstractmethod
    async def unread_notification_count(self, user_id: int) -> int:
        pass


class INotificationPubsubRepository(ABC):
    @abstractmethod
    async def publish(self, channel: str, message: str) -> None:
        pass
