from typing import Any

from pydantic import BaseModel, Field

from modules.notification.application.dtos import NotificationMessageTemplate
from modules.notification.domain.entity import NotificationType
from modules.notification.domain.template_validator_interface import (
    INotificationTemplateValidator,
)


class InvitationTemplateContext(BaseModel):
    from_user_name: str = Field(..., min_length=1)
    business_name: str = Field(..., min_length=1)
    role: str = Field(..., min_length=1)

class InvitationAcceptedTemplateContext(BaseModel):
    to_user_name: str = Field(..., min_length=1)
    business_name: str = Field(..., min_length=1)
    role: str = Field(..., min_length=1)

class InvitationRejectedTemplateContext(BaseModel):
    to_user_name: str = Field(..., min_length=1)
    business_name: str = Field(..., min_length=1)
    role: str = Field(..., min_length=1)

class InvitationCancelledTemplateContext(BaseModel):
    from_user_name: str = Field(..., min_length=1)
    business_name: str = Field(..., min_length=1)
    role: str = Field(..., min_length=1)


class InvitationNotificationTemplateValidator(INotificationTemplateValidator):
    @property
    def notification_type(self) -> NotificationType:
        return NotificationType.INVITATION

    def validate(self, template_context: dict[str, Any]) -> dict[str, Any]:
        return InvitationTemplateContext.model_validate(template_context).model_dump()

    def template(self) -> NotificationMessageTemplate:
        return NotificationMessageTemplate(
            title="You have been invited to a new business",
            message=(
                "You have been invited to a new business by {from_user_name} "
                "to join {business_name} as {role}."
            ),
        )

class InvitationAcceptedNotificationTemplateValidator(INotificationTemplateValidator):
    @property
    def notification_type(self) -> NotificationType:
        return NotificationType.INVITATION_ACCEPTED

    def validate(self, template_context: dict[str, Any]) -> dict[str, Any]:
        return InvitationAcceptedTemplateContext.model_validate(template_context).model_dump()
    
    def template(self) -> NotificationMessageTemplate:
        return NotificationMessageTemplate(
            title="Your invitation has been accepted",
            message=(
                "Your invitation request to join {business_name} as {role} has been accepted by {to_user_name}."
            ),
        )


class InvitationRejectedNotificationTemplateValidator(INotificationTemplateValidator):
    @property
    def notification_type(self) -> NotificationType:
        return NotificationType.INVITATION_REJECTED

    def validate(self, template_context: dict[str, Any]) -> dict[str, Any]:
        return InvitationRejectedTemplateContext.model_validate(template_context).model_dump()
    
    def template(self) -> NotificationMessageTemplate:
        return NotificationMessageTemplate(
            title="Your invitation has been rejected",
            message=(
                "Your invitation request to join {business_name} as {role} has been rejected by {to_user_name}."
            ),
        )

class InvitationCancelledNotificationTemplateValidator(INotificationTemplateValidator):
    @property
    def notification_type(self) -> NotificationType:
        return NotificationType.INVITATION_CANCELLED

    def validate(self, template_context: dict[str, Any]) -> dict[str, Any]:
        return InvitationCancelledTemplateContext.model_validate(template_context).model_dump()
    
    def template(self) -> NotificationMessageTemplate:
        return NotificationMessageTemplate(
            title="Your invitation has been revoked",
            message=(
                "Your invitation to join {business_name} as {role} has been revoked by {from_user_name}."
            ),
        )