from abc import ABC, abstractmethod
from typing import List, Optional

from modules.invitation.domain.entity import BusinessInvite


class IInvitationRepository(ABC):
    @abstractmethod
    async def create_invitation(self, invitation: BusinessInvite) -> BusinessInvite:
        pass

    @abstractmethod
    async def get_invitations_send_by_user_id_and_business_id(
        self, user_id: int, business_id: int
    ) -> List[BusinessInvite]:
        pass
    @abstractmethod
    async def get_invitation_by_to_user_id_and_business_id(self, to_user_id: int, business_id: int) -> BusinessInvite:
        pass
    
    @abstractmethod
    async def get_all_invitations_sent_by_user_id(self, user_id: int) -> List[BusinessInvite]:
        pass
    

    
    @abstractmethod
    async def get_invitation_by_id(self, invitation_id: int) -> BusinessInvite:
        pass

    @abstractmethod
    async def accept_invitation(self, invitation: BusinessInvite) -> BusinessInvite:
        pass

    @abstractmethod
    async def reject_invitation(self, invitation: BusinessInvite) -> BusinessInvite:
        pass

    @abstractmethod
    async def cancel_invitation(self, invitation: BusinessInvite) -> BusinessInvite:
        pass

    @abstractmethod
    async def get_all_invitations_received_by_user_id(self, user_id: int) -> List[BusinessInvite]:
        pass