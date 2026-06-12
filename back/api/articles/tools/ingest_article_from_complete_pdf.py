"""Ingest one article from a page range inside a complete PDF.

Example:
    uv run python -m api.articles.tools.ingest_article_from_complete_pdf \
      --product-url "https://example.com/article" \
      --title "Mon article" \
      --reference "ADL 2026-05" \
      --pdf-path "../output/pdf/annales_des_loyers_2026_05.pdf" \
      --page-from 3 \
      --page-to 8
"""

from __future__ import annotations

import argparse
import asyncio
import logging
import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter
from starlette.datastructures import UploadFile


BACK_DIR = Path(__file__).resolve().parents[3]
if str(BACK_DIR) not in sys.path:
    sys.path.insert(0, str(BACK_DIR))

from api.articles.services.articles import (  # noqa: E402
    ArticleIngestionFailed,
    create_article_and_prepare_processing,
    process_article_after_creation,
)
from api.articles.services.pdf import slugify_title  # noqa: E402
from settings import settings  # noqa: E402


logger = logging.getLogger(__name__)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description=(
            "Cut an article from a complete PDF and ingest it with the local "
            "article pipeline."
        )
    )
    parser.add_argument("--product-url", required=True)
    parser.add_argument("--title", required=True)
    parser.add_argument("--reference", required=True)
    parser.add_argument("--pdf-path", required=True, type=Path)
    parser.add_argument(
        "--page-from",
        required=True,
        type=int,
        help="First page to keep, 1-indexed and inclusive.",
    )
    parser.add_argument(
        "--page-to",
        required=True,
        type=int,
        help="Last page to keep, 1-indexed and inclusive.",
    )
    return parser.parse_args()


def extract_pdf_pages(
    *,
    source_pdf_path: Path,
    title: str,
    page_from: int,
    page_to: int,
) -> Path:
    source_pdf_path = source_pdf_path.expanduser().resolve()
    if not source_pdf_path.exists():
        raise FileNotFoundError(f"PDF not found: {source_pdf_path}")

    if page_from < 1:
        raise ValueError("--page-from must be greater than or equal to 1")

    if page_to < page_from:
        raise ValueError("--page-to must be greater than or equal to --page-from")

    reader = PdfReader(source_pdf_path)
    page_count = len(reader.pages)
    if page_to > page_count:
        raise ValueError(
            f"Requested pages {page_from}-{page_to}, but PDF has {page_count} pages"
        )

    writer = PdfWriter()
    for page_index in range(page_from - 1, page_to):
        writer.add_page(reader.pages[page_index])

    extract_dir = settings.storage_dir / "extracted_pdf"
    extract_dir.mkdir(parents=True, exist_ok=True)

    output_path = extract_dir / (
        f"{slugify_title(title)}-pages-{page_from}-{page_to}.pdf"
    )
    with output_path.open("wb") as output_file:
        writer.write(output_file)

    return output_path


async def ingest_extracted_pdf(
    *,
    product_url: str,
    title: str,
    reference: str,
    extracted_pdf_path: Path,
) -> None:
    with extracted_pdf_path.open("rb") as pdf_file:
        upload_file = UploadFile(
            file=pdf_file,
            filename=extracted_pdf_path.name,
        )
        response = await create_article_and_prepare_processing(
            product_url=product_url,
            title=title,
            reference=reference,
            file=upload_file,
        )

    logger.info("Article created in InstantDB: %s", response.article_id)

    await process_article_after_creation(
        article_id=response.article_id,
        pdf_path=response.pdf_path,
        md_path=response.md_path,
        json_path=response.json_path,
        product_url=product_url,
    )

    logger.info("Article ingestion completed: %s", response.article_id)
    logger.info("Extracted PDF: %s", extracted_pdf_path)
    logger.info("Stored PDF: %s", response.pdf_path)
    logger.info("Markdown debug file: %s", response.md_path)
    logger.info("JSON debug file: %s", response.json_path)


async def async_main() -> None:
    args = parse_args()
    extracted_pdf_path = extract_pdf_pages(
        source_pdf_path=args.pdf_path,
        title=args.title,
        page_from=args.page_from,
        page_to=args.page_to,
    )
    logger.info("Extracted pages %s-%s to %s", args.page_from, args.page_to, extracted_pdf_path)

    try:
        await ingest_extracted_pdf(
            product_url=args.product_url,
            title=args.title,
            reference=args.reference,
            extracted_pdf_path=extracted_pdf_path,
        )
    finally:
        extracted_pdf_path.unlink(missing_ok=True)
        logger.info("Deleted extracted PDF: %s", extracted_pdf_path)


def main() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
    )
    try:
        asyncio.run(async_main())
    except ArticleIngestionFailed as exc:
        logger.error("Article ingestion failed. article_id=%s\n%s", exc.article_id, exc.raw_error)
        raise SystemExit(1) from exc


if __name__ == "__main__":
    main()
