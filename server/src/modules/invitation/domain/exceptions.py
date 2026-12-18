from shared.base_exception import BaseAppException


class BusinessInviteAlreadyExistsException(BaseAppException):
    def __init__(
        self,
        message: str = "Business invite already exists",
        status_code: int = 400,
    ):
        super().__init__(message, status_code)


class BusinessInviteNotFoundException(BaseAppException):
    def __init__(
        self,
        message: str = "Business invite not found",
        status_code: int = 404,
    ):
        super().__init__(message, status_code)


class BusinessInviteCreationFailedException(BaseAppException):
    def __init__(
        self,
        message: str = "Failed to create business invite",
        status_code: int = 500,
    ):
        super().__init__(message, status_code)


class BusinessInviteAcceptanceFailedException(BaseAppException):
    def __init__(
        self,
        message: str = "Failed to accept business invite",
        status_code: int = 500,
    ):
        super().__init__(message, status_code)


class BusinessInviteRejectionFailedException(BaseAppException):
    def __init__(
        self,
        message: str = "Failed to reject business invite",
        status_code: int = 500,
    ):
        super().__init__(message, status_code)


class BusinessInviteCancellationFailedException(BaseAppException):
    def __init__(
        self,
        message: str = "Failed to cancel business invite",
        status_code: int = 500,
    ):
        super().__init__(message, status_code)

class NotAllowedToAccessThisBusiness(BaseAppException):
    def __init__(
        self,
        message: str = "You are not allowed to access this business",
        status_code: int = 403,
    ):
        super().__init__(message, status_code)

class NotAllowedToAcceptThisInvitation(BaseAppException):
    def __init__(
        self,
        message: str = "You are not allowed to accept this invitation",
        status_code: int = 403,
    ):
        super().__init__(message, status_code)

class NotAllowedToRejectThisInvitation(BaseAppException):
    def __init__(
        self,
        message: str = "You are not allowed to reject this invitation",
        status_code: int = 403,
    ):
        super().__init__(message, status_code)

class NotAllowedToCancelThisInvitation(BaseAppException):
    def __init__(
        self,
        message: str = "You are not allowed to cancel this invitation",
        status_code: int = 403,
    ):
        super().__init__(message, status_code)

class InvitationAlreadyAcceptedException(BaseAppException):
    def __init__(
        self,
        message: str = "Invitation already accepted",
        status_code: int = 400,
    ):
        super().__init__(message, status_code)

class InvitationAlreadyRejectedException(BaseAppException):
    def __init__(
        self,
        message: str = "Invitation already rejected",
        status_code: int = 400,
    ):
        super().__init__(message, status_code)

class InvitationAlreadyCancelledException(BaseAppException):
    def __init__(
        self,
        message: str = "Invitation already cancelled", 
        status_code: int = 400,
    ):
        super().__init__(message, status_code)

class InvitationAlreadyExistsException(BaseAppException):
    def __init__(
        self,
        message: str = "A pending or accepted invitation already exists for this user and business",
        status_code: int = 400,
    ):
        super().__init__(message, status_code)

class AlreadyAMemberOfThisBusinessException(BaseAppException):
    def __init__(
        self,
        message: str = "User is already a member of this business",
        status_code: int = 400,
    ):
        super().__init__(message, status_code)