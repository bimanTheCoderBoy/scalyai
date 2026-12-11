from shared.base_exception import BaseAppException


class NotificationChannelNotSupportedError(BaseAppException):
    def __init__(
        self,
        message: str = "Notification channel is not supported",
        status_code: int = 400,
    ):
        super().__init__(message, status_code)

class NotificationCreationFailedException(BaseAppException):
    def __init__(
        self,
        message: str = "Failed to create notification",
        status_code: int = 500,
    ):
        super().__init__(message, status_code)





class InAppNotificationGetFailedException(BaseAppException):
    def __init__(
        self,
        message: str = "Failed to get in-app notification",
        status_code: int = 500,
    ):
        super().__init__(message, status_code)

class UserNotFoundToGetNotificationsException(BaseAppException):
    def __init__(
        self,
        message: str = "User not found to get notifications",
        status_code: int = 404,
    ):
        super().__init__(message, status_code)


class NotificationTypeNotSupportedError(BaseAppException):
    def __init__(
        self,
        message: str = "Notification type is not supported",
        status_code: int = 400,
    ):
        super().__init__(message, status_code)


class NotificationTemplateValidationError(BaseAppException):
    def __init__(
        self,
        message: str = "Invalid notification template context",
        status_code: int = 400,
    ):
        super().__init__(message, status_code)


class NotificationPubsubPublishError(BaseAppException):
    def __init__(
        self,
        message: str = "Failed to publish notification to pubsub",
        status_code: int = 500,
    ):
        super().__init__(message, status_code)

class InAppNotificationReadFailedException(BaseAppException):
    def __init__(
        self,
        message: str = "Failed to read all notifications",
        status_code: int = 500,
    ):
        super().__init__(message, status_code)
