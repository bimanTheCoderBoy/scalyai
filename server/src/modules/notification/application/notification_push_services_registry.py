from collections.abc import Mapping
from modules.notification.domain.service_interface import IPushNotification
from modules.notification.domain.entity import NotificationChannel

class NotificationPushServicesRegistry:
    def __init__(self, services_map: Mapping[NotificationChannel, IPushNotification]):
        self._services_map = services_map

    def get_service(self, channel: NotificationChannel) -> IPushNotification | None:
        return self._services_map.get(channel)
