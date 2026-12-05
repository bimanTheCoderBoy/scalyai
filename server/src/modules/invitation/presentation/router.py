from fastapi import APIRouter, Depends, Request
from typing import List
from container.app.infrastructure_uow import InfrastructureUnitOfWork
from modules.invitation.application.dtos import (
    BusinessInviteCreateSchema,
    BusinessInviteRequestSchema,
    BusinessInviteResponseSchema,
    BusinessInviteReceivedResponseSchema,
)
from modules.invitation.domain.exceptions import BusinessInviteCreationFailedException, BusinessInviteAcceptanceFailedException, BusinessInviteRejectionFailedException, BusinessInviteCancellationFailedException
from modules.notification.application.dtos import NotificationJobEnqueuePayload
from modules.notification.domain.entity import NotificationType
from modules.notification.application.validators.invitation_notification_template_validator import InvitationTemplateContext
from shared.logger import get_scaly_logger

logger = get_scaly_logger(name=__name__)

router = APIRouter(prefix="/api/v1/invitations", tags=["invitations"])


@router.post("/send", response_model=BusinessInviteResponseSchema)
async def create_invitation(
    invitation: BusinessInviteRequestSchema,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(InfrastructureUnitOfWork),
):
    async with uow:
        clerk_id = request.state.user["sub"]
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        
        to_user = await uow.user_service.get_user_by_email(email=invitation.to_user_email)

        invitation_create = BusinessInviteCreateSchema(
            business_id=invitation.business_id,
            from_user_id=user.id,
            to_user_id=to_user.id,
            role=invitation.role,
        )
        response_invitation = await uow.invitation_service.send_invitation(
            invitation_create=invitation_create
        )   
        try:
            await uow.commit()
            return response_invitation
        except Exception as e:
            await uow.rollback()
            logger.error(f"Error creating invitation: {e}")
            raise BusinessInviteCreationFailedException()

@router.get("/send")
async def get_all_invitations_sent(
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(InfrastructureUnitOfWork),
):
    async with uow:
        clerk_id = request.state.user["sub"]
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        invitations = await uow.invitation_service.get_all_invitations_sent_by_user_id(user.id)
        return invitations

@router.get("/received", response_model=List[BusinessInviteReceivedResponseSchema])
async def get_all_invitations_received(
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(InfrastructureUnitOfWork),
):
    async with uow:
        clerk_id = request.state.user["sub"]
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        invitations = await uow.invitation_service.get_all_invitations_received_by_user_id(user.id)
        return invitations


@router.post("/accept/{invitation_id}", response_model=BusinessInviteResponseSchema)
async def accept_invitation(
    invitation_id: int,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(InfrastructureUnitOfWork),
):
    async with uow:
        clerk_id = request.state.user["sub"]
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        invitation = await uow.invitation_service.accept_invitation(invitation_id=invitation_id, to_user_id=user.id)
        try:
            await uow.commit()
            return invitation
        except Exception as e:
            await uow.rollback()
            logger.error(f"Error accepting invitation: {e}")
            raise BusinessInviteAcceptanceFailedException()
        finally:
            await uow.rollback()

@router.post("/reject/{invitation_id}", response_model=BusinessInviteResponseSchema)
async def reject_invitation(
    invitation_id: int,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(InfrastructureUnitOfWork),
):
    async with uow:
        clerk_id = request.state.user["sub"]
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        invitation = await uow.invitation_service.reject_invitation(invitation_id=invitation_id, to_user_id=user.id)

        try:
            await uow.commit()
            return invitation
        except Exception as e:
            await uow.rollback()
            logger.error(f"Error rejecting invitation: {e}")
            raise BusinessInviteRejectionFailedException()
        finally:
            await uow.rollback()

@router.post("/cancel/{invitation_id}", response_model=BusinessInviteResponseSchema)
async def cancel_invitation(
    invitation_id: int,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(InfrastructureUnitOfWork),
):
    async with uow:
        clerk_id = request.state.user["sub"]
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        invitation = await uow.invitation_service.cancel_invitation(invitation_id=invitation_id, from_user_id=user.id)
        try:
            await uow.commit()
            return invitation
        except Exception as e:
            await uow.rollback()
            logger.error(f"Error cancelling invitation: {e}")
            raise BusinessInviteCancellationFailedException()
        finally:
            await uow.rollback()
