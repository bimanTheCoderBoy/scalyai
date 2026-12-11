from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from modules.notification.application.dtos import NotificationResponseSchema
from modules.notification.application.notification_sse_stream_service import (
    NotificationSseStreamService,
)
from modules.notification.domain.entity import NotificationChannel
from typing import List
from container.app.infrastructure_uow import InfrastructureUnitOfWork
from container.app.dependencies import get_uow, get_notification_sse_stream_service
from modules.notification.domain.exceptions import InAppNotificationGetFailedException, UserNotFoundToGetNotificationsException
from fastapi.security import HTTPBearer
from fastapi import Query
router = APIRouter(prefix="/api/v1/notifications", tags=["notifications"], dependencies=[Depends(HTTPBearer())])


#Get notifications for the user in side the Webapp
@router.get("/", response_model=List[NotificationResponseSchema])
async def get_in_app_notifications_by_user_id(request: Request,limit: int = Query(50, ge=1, le=100), offset: int = Query(0, ge=0), uow: InfrastructureUnitOfWork = Depends(get_uow)):
    
    user_clerk_id = request.state.user["sub"]
    async with uow:
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=user_clerk_id)
        if not user:
            raise UserNotFoundToGetNotificationsException()
        notifications = await uow.in_app_notification_get_service.get_notifications(user_id=user.id, limit=limit, offset=offset)
        try:
            await uow.commit()
        except Exception:
            await uow.rollback()
            raise InAppNotificationGetFailedException()
        return notifications


@router.get("/stream/{channel}")
async def stream_notifications(
    channel: NotificationChannel,
    request: Request,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
    sse_service: NotificationSseStreamService = Depends(
        get_notification_sse_stream_service
    ),
):
    if channel not in [NotificationChannel.IN_APP]:
        raise HTTPException(
            status_code=400,
            detail="Realtime stream is not available for this channel",
        )

    user_clerk_id = request.state.user["sub"]
    async with uow:
        user = await uow.user_service.get_user_by_clerk_id(clerk_id=user_clerk_id)
        if not user:
            raise UserNotFoundToGetNotificationsException()
        user_id = user.id

    async def event_generator():
        async for event in sse_service.stream_events(user_id, channel):
            yield event

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            # "X-Accel-Buffering": "no", # will be needed for nginx to disable buffering
        },
    )


#TODO : read-all inApp api
#TODO : unread-count inApp api
