from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class ArticleMetadata(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str
    author: str | None


class ArticleIndexing(BaseModel):
    model_config = ConfigDict(extra="forbid")

    summary: str
    hypothetical_questions: list[str] = Field(min_length=1)
    tags: list[str] = Field(min_length=1)


class ExtractedArticleInfo(BaseModel):
    model_config = ConfigDict(extra="forbid")

    metadata: ArticleMetadata
    indexing: ArticleIndexing


class ArticleQueuedResponse(BaseModel):
    ok: Literal[True] = True
    article_id: str
    status: str
    pdf_path: str
    md_path: str
    json_path: str
    qdrant_collection: str


class ArticleIngestionErrorResponse(BaseModel):
    ok: Literal[False] = False
    article_id: str | None
    error: str


class ArticleDeleteResponse(BaseModel):
    ok: Literal[True] = True
    article_id: str
    deleted_from_qdrant: bool = True
    deleted_from_instantdb: bool = True


class ArticlePayloadResponse(BaseModel):
    ok: Literal[True] = True
    article_id: str
    payload: dict[str, Any]


def extract_infos_output_schema() -> dict[str, Any]:
    return ExtractedArticleInfo.model_json_schema()
