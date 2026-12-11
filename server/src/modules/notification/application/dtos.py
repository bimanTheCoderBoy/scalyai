from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, Field

from modules.notification.domain.entity import NotificationChannel, NotificationType


class NotificationJobPayload(BaseModel):
    channel: NotificationChannel = Field(..., description="The channel to send the notification to")
    user_id: int = Field(..., description="The ID of the user to send the notification to")
    type: NotificationType = Field(..., description="The type of the notification")
    template_context: dict[str, Any] = Field(
        default_factory=dict,
        description="Context used to validate and render the notification template",
    )
class NotificationJobEnqueuePayload(BaseModel):
    user_id: int = Field(..., description="The ID of the user to send the notification to")
    type: NotificationType = Field(..., description="The type of the notification")
    template_context: dict[str, Any] = Field(
        default_factory=dict,
        description="Context used to validate and render the notification template",
    )

class NotificationEnqueueResult(BaseModel):
    job_id: str | None = Field(
        default=None, description="TaskIQ task id when enqueue succeeds"
    )
    success: bool = Field(..., description="Whether the job was enqueued successfully")
    error: str | None = Field(
        default=None, description="The error message when the job was not enqueued successfully"
    )


class NotificationMessageTemplate(BaseModel):
    title: str = Field(..., description="The title of the notification")
    message: str = Field(..., description="The message of the notification")


class RenderedNotificationDraft(BaseModel):
    user_id: int = Field(..., description="The ID of the user to send the notification to")
    type: NotificationType = Field(..., description="The type of the notification")
    title: str = Field(..., description="The rendered title of the notification")
    message: str = Field(..., description="The rendered message of the notification")
    extra_data: dict[str, Any] | None = Field(
        default=None, description="Validated template context and optional metadata"
    )


class NotificationCreateSchema(BaseModel):
    user_id: int = Field(
        ..., description="The ID of the user to send the notification to"
    )
    title: str = Field(..., description="The title of the notification")
    message: str = Field(..., description="The message of the notification")
    type: NotificationType = Field(
        ..., description="The type of the notification"
    )
    extra_data: Optional[dict] = Field(
        default=None, description="The extra data of the notification"
    )


class NotificationResponseSchema(NotificationCreateSchema):
    id: int = Field(..., description="The ID of the notification")
    created_at: datetime = Field(
        ..., description="The date and time the notification was created"
    )
    updated_at: datetime = Field(
        ..., description="The date and time the notification was last updated"
    )
    is_read: bool = Field(..., description="Whether the notification has been read")

    class Config:
        from_attributes = True

class GetNotificationsResponseDTO(BaseModel):
    notifications: list[NotificationResponseSchema] = Field(..., description="The notifications")
    unread_notification_count: int = Field(..., description="The number of unread notifications")