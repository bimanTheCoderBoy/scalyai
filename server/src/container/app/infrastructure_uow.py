from modules.business.application.business_service import BusinessService
from modules.business.application.member_service import BusinessMemberService
from modules.business.infrastructure.business_repository import BusinessRepository
from modules.business.infrastructure.member_repository import BusinessMemberRepository
from modules.invitation.application.invitation_service import BusinessInviteService
from modules.invitation.infrastructure.invitation_repository import (
    InvitationsRepository,
)
from modules.notification.application.in_app_notification_get_service import InAppNotificationGetService
from modules.notification.application.notification_inject_service import NotificationInjectService
from modules.notification.application.notification_preference_service import NotificationPreferenceService
from modules.notification.infrastructure.in_app_notification_repository import (
    InAppNotificationRepository,
)
from modules.user.application.user_service import UserService
from modules.user.infrastructure.user_repository import UserRepository
from shared.uow import BaseUnitOfWork


class InfrastructureUnitOfWork(BaseUnitOfWork):
    def __init__(self):
        super().__init__()
        self._user_repo: UserRepository | None = None
        self._business_repo: BusinessRepository | None = None
        self._business_member_repo: BusinessMemberRepository | None = None
        self._user_service: UserService | None = None
        self._business_service: BusinessService | None = None
        self._business_member_service: BusinessMemberService | None = None
       

        # dependencies for the invitation  service
        self._invitation_service: BusinessInviteService | None = None

        # dependencies for the notification service
        self._in_app_notification_get_service: InAppNotificationGetService | None = None
        self._notification_inject_service: NotificationInjectService | None = None
        self._notification_preference_service: NotificationPreferenceService | None = None
    @property
    def user_repo(self) -> UserRepository:
        if self._user_repo is None:
            self._user_repo = UserRepository(db=self.session)
        return self._user_repo

    @property
    def business_repo(self) -> BusinessRepository:
        if self._business_repo is None:
            self._business_repo = BusinessRepository(db=self.session)
        return self._business_repo

    @property
    def business_member_repo(self) -> BusinessMemberRepository:
        if self._business_member_repo is None:
            self._business_member_repo = BusinessMemberRepository(db=self.session)
        return self._business_member_repo

    @property
    def user_service(self) -> UserService:
        if self._user_service is None:
            self._user_service = UserService(user_repo=self.user_repo)
        return self._user_service

    @property
    def business_service(self) -> BusinessService:
        if self._business_service is None:
            self._business_service = BusinessService(
                business_repo=self.business_repo,
                business_member_repo=self.business_member_repo,
            )
        return self._business_service

    @property
    def business_member_service(self) -> BusinessMemberService:
        if self._business_member_service is None:
            self._business_member_service = BusinessMemberService(
                business_member_repo=self.business_member_repo,
                business_repo=self.business_repo,
                user_repo=self.user_repo,
            )
        return self._business_member_service

    @property
    def in_app_notification_get_service(self) -> InAppNotificationGetService:
        if self._in_app_notification_get_service is None:
            in_app_notification_get_repo = InAppNotificationRepository(db=self.session)
            self._in_app_notification_get_service = InAppNotificationGetService(
                in_app_notification_get_repo=in_app_notification_get_repo,
            )
        return self._in_app_notification_get_service
    

    @property
    def notification_inject_service(self) -> NotificationInjectService:
        if self._notification_inject_service is None:
            self._notification_inject_service = NotificationInjectService(preference_service=self.notification_preference_service)
        return self._notification_inject_service

    # dependencies for the notification service
    @property
    def notification_preference_service(self) -> NotificationPreferenceService:
        if self._notification_preference_service is None:
            self._notification_preference_service = NotificationPreferenceService()
        return self._notification_preference_service


    @property
    def invitation_service(self) -> BusinessInviteService:
        if self._invitation_service is None:
            invitations_repo = InvitationsRepository(db=self.session)
            self._invitation_service = BusinessInviteService(
                invitations_repository=invitations_repo,
                notification_inject_service=self.notification_inject_service,
            )
        return self._invitation_service
