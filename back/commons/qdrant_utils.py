from typing import Any, Literal, NotRequired, TypedDict

from qdrant_client import QdrantClient, models
from qdrant_client.models import Document, PointStruct

from commons.qdrant import (
    encoder,
    late_interaction_embedding_model,
    qdrant_host,
    qdrant_port,
    sparse_embedding_model,
)


ARTICLES_COLLECTION_NAME = "articles"


client = QdrantClient(host=qdrant_host, port=qdrant_port)


class ArticleSearchResult(TypedDict):
    article_id: str
    title: str | None
    author: str | None
    product_url: str | None
    summary: str | None
    hypothetical_questions: list[str]
    tags: list[str]
    score: float | None

class ArticleSearchToolResponse(TypedDict):
    status: Literal["success", "error"]
    message: NotRequired[str]
    results: NotRequired[list[ArticleSearchResult]]


def ensure_articles_collection_exists() -> None:
    if client.collection_exists(ARTICLES_COLLECTION_NAME):
        return

    client.create_collection(
        collection_name=ARTICLES_COLLECTION_NAME,
        vectors_config={
            "dense": models.VectorParams(
                size=encoder.get_embedding_dimension(),
                distance=models.Distance.COSINE,
            ),
            "multi": models.VectorParams(
                size=96,
                distance=models.Distance.COSINE,
                multivector_config=models.MultiVectorConfig(
                    comparator=models.MultiVectorComparator.MAX_SIM,
                ),
                hnsw_config=models.HnswConfigDiff(m=0),
            ),
        },
        sparse_vectors_config={
            "sparse": models.SparseVectorParams(modifier=models.Modifier.IDF)
        },
    )


def _indexing_text(indexing: dict) -> str:
    questions = indexing.get("hypothetical_questions") or []
    tags = indexing.get("tags") or []
    return "\n".join(
        [
            str(indexing.get("summary", "")),
            *[str(question) for question in questions],
            *[str(tag) for tag in tags],
        ]
    )


def store_article(
    article_id: str,
    metadata: dict,
    indexing: dict,
    product_url: str,
) -> None:
    ensure_articles_collection_exists()

    text = _indexing_text(indexing)
    point = PointStruct(
        id=article_id,
        vector={
            "dense": encoder.encode(text).tolist(),
            "sparse": Document(text=text, model=sparse_embedding_model),
            "multi": Document(text=text, model=late_interaction_embedding_model),
        },
        payload={
            "article_id": article_id,
            "title": metadata.get("title"),
            "author": metadata.get("author"),
            "product_url": product_url,
            "summary": indexing.get("summary"),
            "hypothetical_questions": indexing.get("hypothetical_questions", []),
            "tags": indexing.get("tags", []),
        },
    )

    client.upload_points(
        collection_name=ARTICLES_COLLECTION_NAME,
        points=[point],
        batch_size=1,
    )


def store_in_qdrant(
    article_id: str,
    metadata: dict,
    indexing: dict,
    product_url: str,
) -> None:
    store_article(
        article_id=article_id,
        metadata=metadata,
        indexing=indexing,
        product_url=product_url,
    )


def get_article_payload_from_qdrant(article_id: str) -> dict[str, Any] | None:
    records = client.retrieve(
        collection_name=ARTICLES_COLLECTION_NAME,
        ids=[article_id],
        with_payload=True,
        with_vectors=False,
    )
    if not records:
        return None

    return records[0].payload or {}


def _article_search_result(point: Any) -> ArticleSearchResult:
    payload = point.payload or {}
    return {
        "article_id": str(payload.get("article_id") or point.id),
        "title": payload.get("title"),
        "author": payload.get("author"),
        "product_url": payload.get("product_url"),
        "summary": payload.get("summary"),
        "hypothetical_questions": payload.get("hypothetical_questions") or [],
        "tags": payload.get("tags") or [],
        "score": float(point.score) if point.score is not None else None,
    }


def query_article_collection(
    query: str,
    limit: int = 5,
    collection_name: str = ARTICLES_COLLECTION_NAME,
) -> list[ArticleSearchResult]:
    """Search the article vector collection and return structured article records."""
    normalized_query = query.strip()
    if not normalized_query:
        return []

    safe_limit = max(1, min(limit, 20))
    prefetch_limit = max(safe_limit * 4, 20)
    prefetch = [
        models.Prefetch(
            query=encoder.encode(normalized_query).tolist(),
            using="dense",
            limit=prefetch_limit,
        ),
        models.Prefetch(
            query=Document(text=normalized_query, model=sparse_embedding_model),
            using="sparse",
            limit=prefetch_limit,
        ),
    ]

    results = client.query_points(
        collection_name=collection_name,
        prefetch=prefetch,
        query=models.FusionQuery(fusion=models.Fusion.RRF),
        with_payload=True,
        limit=safe_limit,
    )
    return [_article_search_result(point) for point in results.points]


def delete_in_qdrant(article_id: str) -> None:
    client.delete(
        collection_name=ARTICLES_COLLECTION_NAME,
        points_selector=models.PointIdsList(
            points=[article_id],
        ),
    )
