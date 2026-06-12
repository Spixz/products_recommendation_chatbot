from typing import Annotated
import asyncio
import logging

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
)
from fastapi.responses import JSONResponse

from api.auth.require_admin_token import require_admin_token
from api.articles.schemas import (
    ArticleDeleteResponse,
    ArticleIngestionErrorResponse,
    ArticlePayloadResponse,
    ArticleQueuedResponse,
)
from api.articles.services.articles import (
    ArticleIngestionFailed,
    create_article_and_prepare_processing,
    delete_article_everywhere,
    process_article_after_creation,
)
from commons.qdrant_utils import get_article_payload_from_qdrant


logger = logging.getLogger(__name__)
router = APIRouter(prefix="/articles", tags=["articles"])


@router.post(
    "",
    response_model=ArticleQueuedResponse,
    responses={500: {"model": ArticleIngestionErrorResponse}},
    status_code=201,
)
async def create_article(
    background_tasks: BackgroundTasks,
    _: Annotated[dict, Depends(require_admin_token)],
    product_url: Annotated[str, Form()],
    title: Annotated[str, Form()],
    reference: Annotated[str, Form()],
    file: Annotated[UploadFile, File()],
) -> ArticleQueuedResponse | JSONResponse:
    try:
        response = await create_article_and_prepare_processing(
            product_url=product_url,
            title=title,
            reference=reference,
            file=file,
        )
        background_tasks.add_task(
            process_article_after_creation,
            article_id=response.article_id,
            pdf_path=response.pdf_path,
            md_path=response.md_path,
            json_path=response.json_path,
            product_url=product_url,
        )
        return response
    except ArticleIngestionFailed as exc:
        logger.error(
            "POST /articles failed before background processing. article_id=%s\n%s",
            exc.article_id,
            exc.raw_error,
        )
        return JSONResponse(
            status_code=500,
            content=ArticleIngestionErrorResponse(
                article_id=exc.article_id,
                error=exc.raw_error,
            ).model_dump(),
        )


@router.get("/{article_id}/payload", response_model=ArticlePayloadResponse)
async def get_article_payload(
    article_id: str,
    _: Annotated[dict, Depends(require_admin_token)],
) -> ArticlePayloadResponse:
    try:
        payload = await asyncio.to_thread(get_article_payload_from_qdrant, article_id)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    if payload is None:
        raise HTTPException(status_code=404, detail="Article payload not found")

    return ArticlePayloadResponse(article_id=article_id, payload=payload)


@router.delete("/{article_id}", response_model=ArticleDeleteResponse)
async def delete_article(
    article_id: str,
    _: Annotated[dict, Depends(require_admin_token)],
) -> ArticleDeleteResponse:
    try:
        await delete_article_everywhere(article_id)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return ArticleDeleteResponse(article_id=article_id)
