from dataclasses import dataclass
import hashlib
import re
import unicodedata
from pathlib import Path
import asyncio

from docling.datamodel.base_models import InputFormat
from docling.datamodel.pipeline_options import PdfPipelineOptions
from docling.document_converter import DocumentConverter, PdfFormatOption
from fastapi import UploadFile

from settings import settings


@dataclass(frozen=True)
class StoredPdf:
    slug: str
    path: Path
    filehash: str


def slugify_title(title: str) -> str:
    normalized = unicodedata.normalize("NFKD", title)
    ascii_title = normalized.encode("ascii", "ignore").decode("ascii")
    ascii_title = re.sub(r"\.pdf\b", " ", ascii_title, flags=re.IGNORECASE)
    ascii_title = re.sub(r"\bpdf\b", " ", ascii_title, flags=re.IGNORECASE)
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", ascii_title.lower()).strip("-")
    return slug or "article"


def _unique_pdf_path(slug: str) -> tuple[str, Path]:
    candidate_slug = slug
    candidate = settings.pdf_dir / f"{candidate_slug}.pdf"
    counter = 2

    while candidate.exists():
        candidate_slug = f"{slug}-{counter}"
        candidate = settings.pdf_dir / f"{candidate_slug}.pdf"
        counter += 1

    return candidate_slug, candidate


async def store_uploaded_pdf(file: UploadFile, title: str) -> StoredPdf:
    contents = await file.read()
    if not contents:
        raise ValueError("Uploaded PDF is empty")

    slug, path = _unique_pdf_path(slugify_title(title))
    await asyncio.to_thread(path.write_bytes, contents)

    return StoredPdf(
        slug=slug,
        path=path,
        filehash=hashlib.sha256(contents).hexdigest(),
    )


def pdf_to_md(pdf_path: Path) -> str:
    pipeline_options = PdfPipelineOptions(do_ocr=False, do_table_structure=False)
    converter = DocumentConverter(
        format_options={
            InputFormat.PDF: PdfFormatOption(pipeline_options=pipeline_options)
        }
    )
    doc = converter.convert(pdf_path).document
    return doc.export_to_markdown().strip()
