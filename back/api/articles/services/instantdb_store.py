from datetime import datetime, timezone

from instantdb import id as instant_id

from api.instantdb import get_db


def create_article(
    *,
    product_url: str,
    title: str,
    reference: str,
    filehash: str,
    category: str,
) -> str:
    article_id = instant_id()
    now = datetime.now(timezone.utc).isoformat()

    get_db().transact(
        get_db()
        .tx.articles[article_id]
        .create(
            {
                "product_url": product_url,
                "reference": reference,
                "filehash": filehash,
                "category": category,
                "status": "just_added",
                "createdAt": now,
                "title": title,
            }
        )
    )

    return article_id


def update_article_status(article_id: str, status: str) -> None:
    get_db().transact(get_db().tx.articles[article_id].update({"status": status}))


def update_article_error(article_id: str, raw_error: str) -> None:
    get_db().transact(
        get_db().tx.articles[article_id].update({"error": {"error": raw_error}})
    )


def delete_article(article_id: str) -> None:
    get_db().transact(get_db().tx.articles[article_id].delete())
