from typing import List

from fastapi import APIRouter, Depends, Request

from container.app.dependencies import get_uow
from container.app.infrastructure_uow import InfrastructureUnitOfWork
from modules.business.application.dtos import (
    BusinessDocumentResponseDTO,
    BusinessMemberPatchDTO,
    BusinessPatchDTO,
    CreateBusinessDTO,
    ResponseBusinessDTO,
    ResponseBusinessMemberDTO,
)
from modules.business.domain.exceptions import (
    BusinessCreationFailedException,
    BusinessDeletionFailedException,
    BusinessDocumentDeletionFailedException,
    BusinessMemberDeletionFailedException,
    BusinessMemberUpdateFailedException,
    BusinessUpdateDetailsPatchFailedException,
    BusinessNotFoundException,
    YouAreNotAllowedToAccessThisBusiness,
    BusinessMemberExitFailedException,
)
from modules.user.domain.exceptions import (
    NoPatchDataFoundException,
    UserNotFoundException,
)
from shared.base_exception import BaseAppException
from shared.logger import get_scaly_logger
from fastapi.security import HTTPBearer

bearer_scheme = HTTPBearer()
logger = get_scaly_logger(name=__name__)

router = APIRouter(prefix="/api/v1/business", tags=["business"], dependencies=[Depends(bearer_scheme)])


@router.get("/documents/{document_id}", response_model=BusinessDocumentResponseDTO)
async def get_business_document(
    document_id: int,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
):
    clerk_id = request.state.user["sub"]

    async with uow:
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        if user is None:
            raise UserNotFoundException()

        return await uow.business_document_service.get_for_user(document_id, user.id)


@router.get("/documents/business/{business_id}", response_model=List[BusinessDocumentResponseDTO])
async def get_business_document_by_business_id(
    business_id: int,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
):
    clerk_id = request.state.user["sub"]

    async with uow:
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        if user is None:
            raise UserNotFoundException()

        return await uow.business_document_service.get_by_user_business(user.id, business_id)


@router.delete("/documents/{document_id}", response_model=BusinessDocumentResponseDTO)
async def delete_business_document(
    document_id: int,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
):
    clerk_id = request.state.user["sub"]

    async with uow:
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        if user is None:
            raise UserNotFoundException()

        try:
            response = await uow.business_document_service.delete_document(
                document_id, user.id
            )
            await uow.commit()
        except BaseAppException:
            await uow.rollback()
            raise
        except Exception as exc:
            await uow.rollback()
            logger.error(f"Error deleting business document {document_id}: {exc}")
            raise BusinessDocumentDeletionFailedException() from exc

        return response


@router.post("/", response_model=ResponseBusinessDTO)
async def create_business(
    request: Request,
    business: CreateBusinessDTO,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
):
    clerk_id = request.state.user["sub"]
    async with uow:
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        response_business_dto = await uow.business_service.create_business(
            business, user_id=user.id
        )
        try:
            await uow.commit()
        except Exception as e:
            await uow.rollback()
            logger.error(f"Error creating business: {e}")
            raise BusinessCreationFailedException()
        return response_business_dto


@router.get("/{business_id}", response_model=ResponseBusinessDTO)
async def get_business_by_id(
    business_id: int,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
):
    async with uow:
        clerk_id = request.state.user["sub"]

        business = await uow.business_service.get_business_by_id(business_id)
        if business is None:
            raise BusinessNotFoundException()
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        if user is None:
            raise UserNotFoundException()
        is_member = await uow.business_member_service.is_user_a_member_of_business(
            business_id, user_id=user.id
        )
        if not is_member:
            raise YouAreNotAllowedToAccessThisBusiness()

        return business


@router.patch("/{business_id}", response_model=ResponseBusinessDTO)
async def patch_business(
    business_id: int,
    request: Request,
    patch: BusinessPatchDTO,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
):
    async with uow:
        clerk_id = request.state.user["sub"]

        business = await uow.business_service.get_business_by_id(business_id)
        if business is None:
            raise BusinessNotFoundException()
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        if user is None:
            raise UserNotFoundException()
        have_access = (
            await uow.business_member_service.have_user_access_to_update_or_delete_business(
                business_id, user_id=user.id
            )
        )
        if not have_access:
            raise YouAreNotAllowedToAccessThisBusiness()
        patch_data = patch.model_dump(exclude_none=True)
        if not patch_data:
            raise NoPatchDataFoundException()
        updated_business = await uow.business_service.patch_business_details(
            business_id, patch_data
        )
        try:
            await uow.commit()
        except Exception as e:
            await uow.rollback()
            logger.error(f"Error patching business: {e}")
            raise BusinessUpdateDetailsPatchFailedException()
        return updated_business


@router.delete("/{business_id}", response_model=ResponseBusinessDTO)
async def delete_business(
    business_id: int,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
):
    async with uow:
        clerk_id = request.state.user["sub"]

        business = await uow.business_service.get_business_by_id(business_id)
        if business is None:
            raise BusinessNotFoundException()
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        if user is None:
            raise UserNotFoundException()
        have_access = (
            await uow.business_member_service.have_user_access_to_update_or_delete_business(
                business_id, user_id=user.id
            )
        )
        if not have_access:
            raise YouAreNotAllowedToAccessThisBusiness()
        deleted_business = await uow.business_service.delete_business(business_id)
        try:
            await uow.commit()
        except Exception as e:
            await uow.rollback()
            logger.error(f"Error deleting business: {e}")
            raise BusinessDeletionFailedException()
        return deleted_business


@router.get("/{business_id}/members", response_model=List[ResponseBusinessMemberDTO])
async def get_members_of_business(
    business_id: int,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
):
    async with uow:
        clerk_id = request.state.user["sub"]
        business = await uow.business_service.get_business_by_id(business_id)
        if business is None:
            raise BusinessNotFoundException()
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        if user is None:
            raise UserNotFoundException()
        is_member = await uow.business_member_service.is_user_a_member_of_business(
            business_id, user_id=user.id
        )
        if not is_member:
            raise YouAreNotAllowedToAccessThisBusiness()
        members = await uow.business_member_service.get_members_of_business(
            business_id
        )
        return members


@router.patch(
    "/{business_id}/members/{member_id}", response_model=ResponseBusinessMemberDTO
)
async def patch_business_member(
    business_id: int,
    member_id: int,
    request: Request,
    patch: BusinessMemberPatchDTO,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
):
    async with uow:
        clerk_id = request.state.user["sub"]
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        if user is None:
            raise UserNotFoundException()
        business = await uow.business_service.get_business_by_id(business_id)
        if business is None:
            raise BusinessNotFoundException()
        have_access = (
            await uow.business_member_service.have_user_access_to_update_or_delete_business(
                business_id, user_id=user.id
            )
        )
        if not have_access:
            raise YouAreNotAllowedToAccessThisBusiness(
                "You are not allowed to update the role or permissions of this member"
            )

        patch_data = patch.model_dump(exclude_none=True)
        if not patch_data:
            raise NoPatchDataFoundException()
        updated_member = await uow.business_member_service.patch_business_member(
            business_id, member_id, patch_data
        )
        try:
            await uow.commit()
        except Exception as e:
            await uow.rollback()
            logger.error(f"Error patching business member: {e}")
            raise BusinessMemberUpdateFailedException()
        return updated_member


@router.delete(
    "/{business_id}/members/{member_id}", response_model=ResponseBusinessMemberDTO
)
async def delete_business_member(
    business_id: int,
    member_id: int,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
):
    async with uow:
        clerk_id = request.state.user["sub"]
        business = await uow.business_service.get_business_by_id(business_id)
        if business is None:
            raise BusinessNotFoundException()
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        if user is None:
            raise UserNotFoundException()
        have_access = (
            await uow.business_member_service.have_user_access_to_update_or_delete_business(
                business_id, user_id=user.id
            )
        )
        if not have_access:
            raise YouAreNotAllowedToAccessThisBusiness(
                "You are not allowed to delete this member"
            )
        deleted_member = await uow.business_member_service.remove_member_from_business(
            business_id, member_id
        )
        try:
            await uow.commit()
        except Exception as e:
            await uow.rollback()
            logger.error(f"Error deleting business member: {e}")
            raise BusinessMemberDeletionFailedException()
        return deleted_member


@router.post(
    "/{business_id}/members/exit", response_model=ResponseBusinessMemberDTO
)
async def exit_business(
    business_id: int,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
):
    async with uow:
        clerk_id = request.state.user["sub"]
        business = await uow.business_service.get_business_by_id(business_id)
        if business is None:
            raise BusinessNotFoundException()

        user = await uow.user_service.get_user_by_clerk_id(clerk_id=clerk_id)
        if user is None:
            raise UserNotFoundException()
        is_member = await uow.business_member_service.is_user_a_member_of_business(
            business_id, user_id=user.id
        )
        if not is_member:
            raise YouAreNotAllowedToAccessThisBusiness()
        exited_member = await uow.business_member_service.exit_business(
            business_id, member_id=user.id
        )
        try:
            await uow.commit()
        except Exception as e:
            await uow.rollback()
            logger.error(f"Error exiting business: {e}")
            raise BusinessMemberExitFailedException()
        return exited_member