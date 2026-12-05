from datetime import datetime

from pydantic import BaseModel, Field

from modules.business.domain.entities import BusinessUserRole
from modules.invitation.domain.entity import BusinessInviteStatus


class BusinessInviteRequestSchema(BaseModel):
    business_id: int = Field(
        ..., description="The ID of the business to invite the user to"
    )
    to_user_email: str = Field(
        ..., description="The email of the user receiving the invitation"
    )
    role: BusinessUserRole = Field(
        ..., description="The role of the user receiving the invitation"
    )



class BusinessInviteCreateSchema(BaseModel):
    business_id: int = Field(
        ..., description="The ID of the business to invite the user to"
    )
    from_user_id: int = Field(
        ..., description="The ID of the user sending the invitation"
    )
    to_user_id: int = Field(
        ..., description="The ID of the user receiving the invitation"
    )
    role: BusinessUserRole = Field(
        ..., description="The role of the user receiving the invitation"
    )


class BusinessInviteResponseSchema(BusinessInviteCreateSchema):
    id: int = Field(..., description="The ID of the invitation")
    status: BusinessInviteStatus = Field(
        ..., description="The status of the invitation"
    )
    created_at: datetime = Field(
        ..., description="The date and time the invitation was created"
    )
    updated_at: datetime = Field(
        ..., description="The date and time the invitation was last updated"
    )

    class Config:
        from_attributes = True

class BusinessInviteReceivedResponseSchema(BaseModel):
    id: int = Field(..., description="The ID of the invitation")
    business_id: int = Field(..., description="The ID of the business")
    from_user_id: int = Field(..., description="The ID of the user sending the invitation")
    status: BusinessInviteStatus = Field(
        ..., description="The status of the invitation"
    )
    business_name: str = Field(
        ..., description="The name of the business"
    )
    from_user_name: str = Field(
        ..., description="The name of the user sending the invitation"
    )
    
    role: BusinessUserRole = Field(
        ..., description="The role of the user receiving the invitation"
    )
    created_at: datetime = Field(
        ..., description="The date and time the invitation was created"
    )
    updated_at: datetime = Field(
        ..., description="The date and time the invitation was last updated"
    )

class BusinessInviteSentResponseSchema(BaseModel):
    id: int = Field(..., description="The ID of the invitation")
    business_id: int = Field(..., description="The ID of the business")
    to_user_id: int = Field(..., description="The ID of the user receiving the invitation")
    status: BusinessInviteStatus = Field(
        ..., description="The status of the invitation"
    )
    business_name: str = Field(
        ..., description="The name of the business"
    )
    to_user_name: str = Field(
        ..., description="The name of the user receiving the invitation"
    )
    role: BusinessUserRole = Field(
        ..., description="The role of the user receiving the invitation"
    )
    created_at: datetime = Field(
        ..., description="The date and time the invitation was created"
    )
    updated_at: datetime = Field(
        ..., description="The date and time the invitation was last updated"
    )