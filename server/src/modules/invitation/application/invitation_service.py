from pydantic import ValidationError
import asyncio
from typing import List
from modules.invitation.application.dtos import (
    BusinessInviteCreateSchema,
    BusinessInviteResponseSchema,
    BusinessInviteReceivedResponseSchema,
    BusinessInviteSentResponseSchema,
)
from modules.invitation.domain.entity import BusinessInvite, BusinessInviteStatus
from modules.invitation.domain.exceptions import BusinessInviteCreationFailedException, NotAllowedToAccessThisBusiness, NotAllowedToAcceptThisInvitation, NotAllowedToRejectThisInvitation, NotAllowedToCancelThisInvitation, InvitationAlreadyExistsException, AlreadyAMemberOfThisBusinessException
from modules.invitation.domain.repository_interface import IInvitationRepository
from modules.notification.application.notification_inject_service import (
    NotificationInjectService,
)
from modules.business.application.member_service import BusinessMemberService
from modules.user.application.user_service import UserService
from modules.business.application.business_service import BusinessService
from modules.business.application.dtos import AddBusinessMemberDTO
from modules.notification.application.dtos import NotificationJobEnqueuePayload
from modules.notification.domain.entity import NotificationType
from modules.notification.application.validators.invitation_notification_template_validator import InvitationTemplateContext, InvitationAcceptedTemplateContext, InvitationRejectedTemplateContext, InvitationCancelledTemplateContext
from shared.logger import get_scaly_logger

logger = get_scaly_logger(name=__name__)


class BusinessInviteService:
    def __init__(
        self,
        invitations_repository: IInvitationRepository,
        notification_inject_service: NotificationInjectService,
        business_service: BusinessService,
        user_service: UserService,
        business_member_service: BusinessMemberService,
    ):
        self.invitations_repository = invitations_repository
        self.notification_inject_service = notification_inject_service
        self.business_service = business_service
        self.user_service = user_service
        self.business_member_service = business_member_service

    async def _enrich_invitation_for_to_user(self, invitation: BusinessInvite) -> BusinessInviteReceivedResponseSchema:
        business = await self.business_service.get_business_by_id(invitation.business_id)
        from_user = await self.user_service.get_user_by_id(invitation.from_user_id)
        return BusinessInviteReceivedResponseSchema(
            id=invitation.id,
            business_id=invitation.business_id,
            from_user_id=invitation.from_user_id,
            status=invitation.status,
            business_name=business.name,
            from_user_name=from_user.name,
            role=invitation.role,
            created_at=invitation.created_at,
            updated_at=invitation.updated_at,
        )
    async def _enrich_invitation_for_from_user(self, invitation: BusinessInvite) -> BusinessInviteSentResponseSchema:
        business = await self.business_service.get_business_by_id(invitation.business_id)
        to_user = await self.user_service.get_user_by_id(invitation.to_user_id)
        return BusinessInviteSentResponseSchema(
            id=invitation.id,
            business_id=invitation.business_id,
            to_user_id=invitation.to_user_id,
            status=invitation.status,
            business_name=business.name,
            to_user_name=to_user.name,
            role=invitation.role,
            created_at=invitation.created_at,
            updated_at=invitation.updated_at,
        )


    async def get_invitation_details_by_id(self, invitation_id: int) -> BusinessInviteReceivedResponseSchema:
        invitation = await self.invitations_repository.get_invitation_by_id(invitation_id)
        return await self._enrich_invitation_for_to_user(invitation)


    async def send_invitation(
        self, invitation_create: BusinessInviteCreateSchema
    ) -> BusinessInviteResponseSchema:

        from_user = await self.user_service.get_user_by_id(invitation_create.from_user_id)
        business = await self.business_service.get_business_by_id(invitation_create.business_id)
        is_member = await self.business_member_service.is_user_a_member_of_business(invitation_create.business_id, from_user.id)
        if not is_member:
            raise NotAllowedToAccessThisBusiness()
        
        #checking does the user is already a member of the business
        is_already_active_member = await self.business_member_service.is_user_a_member_of_business(invitation_create.business_id, invitation_create.to_user_id)
        if is_already_active_member:
            raise AlreadyAMemberOfThisBusinessException()

        #checking does the user have pending invitations
        existing_invitations = await self.invitations_repository.get_invitation_by_to_user_id_and_business_id(invitation_create.to_user_id, invitation_create.business_id)
        have_pending_invitations = any(invite.status == BusinessInviteStatus.PENDING  for invite in existing_invitations)
        if have_pending_invitations:
            raise InvitationAlreadyExistsException()

        invitation_obj = BusinessInvite(
            business_id=invitation_create.business_id,
            from_user_id=invitation_create.from_user_id,
            to_user_id=invitation_create.to_user_id,
            role=invitation_create.role,
            status=BusinessInviteStatus.PENDING,
        )

        invitation_obj = await self.invitations_repository.create_invitation(
            invitation_obj
        )
        #sending notification to the user
        try:
            await self.notification_inject_service.enqueue(
                NotificationJobEnqueuePayload(
                    user_id=invitation_create.to_user_id,
                    type=NotificationType.INVITATION,
                    template_context=InvitationTemplateContext(
                        from_user_name=from_user.name,
                        business_name=business.name,
                        role=invitation_create.role,
                    ).model_dump()
                )
            )
        except Exception as e:
            logger.error(f"Error sending notification: {e}")
        try:
            return BusinessInviteResponseSchema.model_validate(invitation_obj)
        except ValidationError as e:
            logger.error(f"Error sending invitation: {e}")
            raise BusinessInviteCreationFailedException()
    


    async def get_all_invitations_received_by_user_id(self, user_id: int) -> List[BusinessInviteReceivedResponseSchema]:
        invitations = await self.invitations_repository.get_all_invitations_received_by_user_id(user_id)
        enriched_invitations = await asyncio.gather(
        *(self._enrich_invitation_for_to_user(invitation) for invitation in invitations)
    )

        return list(enriched_invitations)
    

    async def get_all_invitations_sent_by_user_id(self, user_id: int) -> List[BusinessInviteSentResponseSchema]:
        invitations = await self.invitations_repository.get_all_invitations_sent_by_user_id(user_id)
        enriched_invitations = await asyncio.gather(
        *(self._enrich_invitation_for_from_user(invitation) for invitation in invitations)
    )

        return list(enriched_invitations)
    


    async def accept_invitation(self, invitation_id: int, to_user_id: int) -> BusinessInviteResponseSchema:
        invitation = await self.invitations_repository.get_invitation_by_id(invitation_id)
        #checking does user have permission to accept the invitation
        if invitation.to_user_id != to_user_id:
            raise NotAllowedToAcceptThisInvitation()
        #checking does invitation is pending
        if invitation.status != BusinessInviteStatus.PENDING:
            raise NotAllowedToAcceptThisInvitation(message="Invitation is not pending")

        add_business_member = AddBusinessMemberDTO(
            user_id=invitation.to_user_id,
            business_id=invitation.business_id,
            role=invitation.role,
        )
        #adding member to business
        business_member = await self.business_member_service.add_member_to_business(add_business_member)
        #updating invitation status to accepted
        invitation = await self.invitations_repository.accept_invitation(invitation)
        # #sending notification to the "from user" who sent the invitation
        enriched_invitation:BusinessInviteSentResponseSchema = await self._enrich_invitation_for_from_user(invitation)
        try:
            await self.notification_inject_service.enqueue(
                NotificationJobEnqueuePayload(
                    user_id=invitation.from_user_id,
                    type=NotificationType.INVITATION_ACCEPTED,
                    template_context=InvitationAcceptedTemplateContext(
                        to_user_name=enriched_invitation.to_user_name,
                        business_name=enriched_invitation.business_name,
                        role=enriched_invitation.role,
                    ).model_dump()
                )
            )
        except Exception as e:
            logger.error(f"Error sending notification: {e}")

        return BusinessInviteResponseSchema.model_validate(invitation)


    async def reject_invitation(self, invitation_id: int,to_user_id: int) -> BusinessInviteResponseSchema:
        invitation = await self.invitations_repository.get_invitation_by_id(invitation_id)
        #checking does user have permission to accept the invitation
        if invitation.to_user_id != to_user_id:
            raise NotAllowedToRejectThisInvitation()
        #checking does invitation is pending
        if invitation.status != BusinessInviteStatus.PENDING:
            raise NotAllowedToRejectThisInvitation(message="Invitation is not pending")
        #rejecting invitation
        invitation = await self.invitations_repository.reject_invitation(invitation)
        # #sending notification to the "from user" who sent the invitation
        enriched_invitation:BusinessInviteSentResponseSchema = await self._enrich_invitation_for_from_user(invitation)
        # #sending notification to the from user
        try:
            await self.notification_inject_service.enqueue(
                NotificationJobEnqueuePayload(
                    user_id=invitation.from_user_id,
                    type=NotificationType.INVITATION_REJECTED,
                    template_context=InvitationRejectedTemplateContext(
                        to_user_name=enriched_invitation.to_user_name,
                        business_name=enriched_invitation.business_name,
                        role=enriched_invitation.role,
                    ).model_dump()
                )
            )
        except Exception as e:
            logger.error(f"Error sending notification: {e}")
        return BusinessInviteResponseSchema.model_validate(invitation)

    async def cancel_invitation(self, invitation_id: int, from_user_id: int) -> BusinessInviteResponseSchema:
        invitation = await self.invitations_repository.get_invitation_by_id(invitation_id)
        #checking does user have permission to cancel the invitation
        if invitation.from_user_id != from_user_id:
            raise NotAllowedToCancelThisInvitation()
        #checking does invitation is pending
        if invitation.status != BusinessInviteStatus.PENDING:
            raise NotAllowedToCancelThisInvitation(message="Invitation is not pending")
        #cancelling invitation
        invitation = await self.invitations_repository.cancel_invitation(invitation)
        # #sending notification to the "to user" who received the invitation
        enriched_invitation:BusinessInviteReceivedResponseSchema = await self._enrich_invitation_for_to_user(invitation)
        try:
            await self.notification_inject_service.enqueue(
                NotificationJobEnqueuePayload(
                    user_id=invitation.to_user_id,
                    type=NotificationType.INVITATION_CANCELLED,
                    template_context=InvitationCancelledTemplateContext(
                        from_user_name=enriched_invitation.from_user_name,
                        business_name=enriched_invitation.business_name,
                        role=enriched_invitation.role,
                    ).model_dump()
                )
            )
        except Exception as e:
            logger.error(f"Error sending notification: {e}")
        return BusinessInviteResponseSchema.model_validate(invitation)
