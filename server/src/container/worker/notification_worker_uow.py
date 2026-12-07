from redis.asyncio import Redis

from modules.notification.application.channel_impls import (
    InAppPushNotificationService
)

from modules.notification.application.notification_pubsub_service import (
    NotificationPubsubService,
)
from modules.notification.application.notification_template_registry import (
    NotificationTemplateRegistry,
)
from modules.notification.application.notification_usecase_service import (
    NotificationUsecaseService,
)
from modules.notification.application.validators.invitation_notification_template_validator import (
    InvitationNotificationTemplateValidator,
    InvitationAcceptedNotificationTemplateValidator,
    InvitationRejectedNotificationTemplateValidator,
    InvitationCancelledNotificationTemplateValidator,
)
from modules.notification.domain.entity import NotificationChannel
from modules.notification.infrastructure.in_app_notification_repository import (
    InAppNotificationRepository,
)
from modules.notification.infrastructure.redis_notification_pubsub_repository import (
    RedisNotificationPubsubRepository,
)
from shared.uow import BaseUnitOfWork
from modules.notification.application.notification_push_services_registry import NotificationPushServicesRegistry
from modules.notification.domain.repository_interface import (
    IInAppNotificationCreateRepository,
    INotificationPubsubRepository,
)


class NotificationWorkerUnitOfWork(BaseUnitOfWork):
    def __init__(self, redis: Redis):
        super().__init__()
        self._redis = redis

        # dependencies for the in-app push service
        self._in_app_notification_create_repo: IInAppNotificationCreateRepository | None = None
        self._in_app_push_service: InAppPushNotificationService | None = None

        # pubsub
        self._notification_pubsub_repo: INotificationPubsubRepository | None = None
        self._notification_pubsub_service: NotificationPubsubService | None = None

        # dependencies for the notification usecase service
        self._template_registry: NotificationTemplateRegistry | None = None
        self._push_services_registry: NotificationPushServicesRegistry | None = None
        # main dependency
        self._notification_usecase_service: NotificationUsecaseService | None = None

    # dependencies for the in-app push service
    @property
    def in_app_notification_create_repo(self) -> IInAppNotificationCreateRepository:
        if self._in_app_notification_create_repo is None:
            self._in_app_notification_create_repo = InAppNotificationRepository(db=self.session)
        return self._in_app_notification_create_repo

    @property
    def in_app_push_service(self) -> InAppPushNotificationService:
        if self._in_app_push_service is None:
            self._in_app_push_service = InAppPushNotificationService(
                in_app_notification_create_repo=self.in_app_notification_create_repo
            )
        return self._in_app_push_service

    @property
    def notification_pubsub_repo(self) -> INotificationPubsubRepository:
        if self._notification_pubsub_repo is None:
            self._notification_pubsub_repo = RedisNotificationPubsubRepository(
                redis=self._redis
            )
        return self._notification_pubsub_repo

    @property
    def notification_pubsub_service(self) -> NotificationPubsubService:
        if self._notification_pubsub_service is None:
            self._notification_pubsub_service = NotificationPubsubService(
                pubsub_repository=self.notification_pubsub_repo,
            )
        return self._notification_pubsub_service

    # dependencies for the notification usecase service
    @property
    def push_services_registry(self) -> NotificationPushServicesRegistry:
        if self._push_services_registry is None:
            self._push_services_registry = NotificationPushServicesRegistry(
                {
                    NotificationChannel.IN_APP: self.in_app_push_service,
                }
            )
        return self._push_services_registry

   

    @property
    def template_registry(self) -> NotificationTemplateRegistry:
        if self._template_registry is None:
            self._template_registry = NotificationTemplateRegistry(
                [InvitationNotificationTemplateValidator(), InvitationAcceptedNotificationTemplateValidator(), InvitationRejectedNotificationTemplateValidator(), InvitationCancelledNotificationTemplateValidator()]
            )
        return self._template_registry

    # main dependency
    @property
    def notification_usecase_service(self) -> NotificationUsecaseService:
        if self._notification_usecase_service is None:
            self._notification_usecase_service = NotificationUsecaseService(
                template_registry=self.template_registry,
                push_services_registry=self.push_services_registry,
                notification_pubsub_service=self.notification_pubsub_service,
                commit=self.commit,
            )
        return self._notification_usecase_service
