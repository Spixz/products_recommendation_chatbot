import asyncio
import json
import logging
import traceback

from pathlib import Path

from fastapi import UploadFile

from api.articles.schemas import ArticleQueuedResponse, extract_infos_output_schema
from api.articles.services.instantdb_store import (
    create_article,
    delete_article,
    update_article_error,
    update_article_status,
)
from api.articles.services.llm import extract_infos
from api.articles.services.pdf import pdf_to_md, store_uploaded_pdf
from commons.qdrant_utils import delete_in_qdrant, store_in_qdrant
from settings import ensure_storage_dirs, settings


logger = logging.getLogger(__name__)


class ArticleIngestionFailed(Exception):
    def __init__(self, raw_error: str, article_id: str | None = None) -> None:
        self.raw_error = raw_error
        self.article_id = article_id
        super().__init__(raw_error)


def determine_category(reference: str) -> str:
    normalized = reference.lower()
    for category in ("adl", "irc"):
        if category in normalized:
            return category
    raise ValueError(f"Could not determine category from reference: {reference}")


def _debug(message: str) -> None:
    logger.info("[debug] %s", message)


async def _write_text(path, content: str) -> None:
    await asyncio.to_thread(path.write_text, content, "utf-8")


async def _write_json(path, content: dict) -> None:
    payload = json.dumps(content, ensure_ascii=False, indent=2)
    await _write_text(path, payload)


async def create_article_and_prepare_processing(
    *,
    product_url: str,
    title: str,
    reference: str,
    file: UploadFile,
) -> ArticleQueuedResponse:
    ensure_storage_dirs()

    try:
        stored_pdf = await store_uploaded_pdf(file, title)
        _debug("step terminé: PDF stocké et hash calculé")

        category = determine_category(reference)
        _debug("step terminé: catégorie déterminée")

        article_id = await asyncio.to_thread(
            create_article,
            product_url=product_url,
            title=title,
            reference=reference,
            filehash=stored_pdf.filehash,
            category=category,
        )
        _debug("step terminé: article créé dans InstantDB")

        md_path = settings.md_dir / f"{stored_pdf.slug}.md"
        json_path = settings.json_dir / f"{stored_pdf.slug}.json"

        return ArticleQueuedResponse(
            article_id=article_id,
            status="just_added",
            pdf_path=str(stored_pdf.path),
            md_path=str(md_path),
            json_path=str(json_path),
            qdrant_collection=settings.qdrant_articles_collection,
        )
    except Exception:
        raw_error = traceback.format_exc()
        logger.exception("Article ingestion failed before InstantDB article creation")
        raise ArticleIngestionFailed(raw_error=raw_error, article_id=None)


async def process_article_after_creation(
    *,
    article_id: str,
    pdf_path: str,
    md_path: str,
    json_path: str,
    product_url: str,
) -> None:
    try:
        await asyncio.to_thread(update_article_status, article_id, "extracting_infos")
        _debug("step terminé: status extracting_infos")

        markdown = await asyncio.to_thread(pdf_to_md, Path(pdf_path))
        await _write_text(Path(md_path), markdown)
        _debug("step terminé: PDF converti en Markdown")

        extracted_infos = await asyncio.to_thread(
            extract_infos,
            markdown,
            extract_infos_output_schema(),
        )
        await _write_json(Path(json_path), extracted_infos)
        _debug("step terminé: infos extraites par LLM")

        await asyncio.to_thread(
            store_in_qdrant,
            article_id,
            extracted_infos["metadata"],
            extracted_infos["indexing"],
            product_url,
        )
        _debug("step terminé: article stocké dans Qdrant")

        await asyncio.to_thread(update_article_status, article_id, "process_done")
        _debug("step terminé: status process_done")
    except Exception:
        raw_error = traceback.format_exc()
        logger.exception("Article ingestion failed after InstantDB article creation")
        try:
            await asyncio.to_thread(update_article_error, article_id, raw_error)
            _debug("step terminé: erreur stockée dans InstantDB")
        except Exception:
            logger.exception(
                "Failed to store article ingestion error in InstantDB. Original error:\n%s",
                raw_error,
            )


async def delete_article_everywhere(article_id: str) -> None:
    try:
        await asyncio.to_thread(delete_in_qdrant, article_id)
        _debug("step terminé: article supprimé dans Qdrant")

        await asyncio.to_thread(delete_article, article_id)
        _debug("step terminé: article supprimé dans InstantDB")
    except Exception:
        logger.exception("Article deletion failed. article_id=%s", article_id)
        raise
