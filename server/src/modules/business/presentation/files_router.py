from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse

from config.storage import build_local_file_storage_client
from container.app.dependencies import get_uow
from container.app.infrastructure_uow import InfrastructureUnitOfWork
from shared.infrastructure.storage.errors import StorageOperationError

router = APIRouter(tags=["files"])


@router.get("/files/{object_key:path}")
async def serve_stored_file(
    object_key: str,
    uow: InfrastructureUnitOfWork = Depends(get_uow),
):
    client = build_local_file_storage_client()
    try:
        path: Path = client.resolve_filesystem_path(object_key)
    except StorageOperationError:
        raise HTTPException(status_code=404, detail="File not found")

    if not path.is_file():
        raise HTTPException(status_code=404, detail="File not found")

    download_filename = path.name
    async with uow:
        document = await uow.business_document_repo.get_by_storage_public_id(object_key)
        if document is not None:
            download_filename = uow.document_policy.sanitize_filename(
                document.original_filename
            )

    return FileResponse(
        path,
        media_type="application/pdf",
        filename=download_filename,
        content_disposition_type="inline",
    )