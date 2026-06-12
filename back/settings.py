from dataclasses import dataclass
import os
from pathlib import Path

from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parent
ARTICLES_DIR = BASE_DIR / "api" / "articles"

load_dotenv(BASE_DIR.parent / ".env")
load_dotenv(BASE_DIR / ".env")


@dataclass(frozen=True)
class Settings:
    base_dir: Path = BASE_DIR
    articles_dir: Path = ARTICLES_DIR
    storage_dir: Path = ARTICLES_DIR / "storage"
    pdf_dir: Path = ARTICLES_DIR / "storage" / "pdf"
    md_dir: Path = ARTICLES_DIR / "storage" / "md"
    json_dir: Path = ARTICLES_DIR / "storage" / "json"
    prompt_path: Path = ARTICLES_DIR / "prompts" / "extract_infos_from_article.txt"

    api_host: str = os.getenv("API_HOST", "127.0.0.1")
    api_port: int = int(os.getenv("API_PORT", "8455"))
    back_reload: bool = os.getenv("BACK_RELOAD", "false").lower() in {
        "1",
        "true",
        "yes",
        "on",
    }

    instant_app_id: str | None = os.getenv("INSTANT_APP_ID")
    instant_app_admin_token: str | None = os.getenv("INSTANT_APP_ADMIN_TOKEN")
    admin_email: str | None = os.getenv("ADMIN_EMAIL")
    admin_password: str | None = os.getenv("ADMIN_PASSWORD")

    gemini_api_key: str | None = os.getenv("GEMINI_API_KEY")
    litellm_model: str = os.getenv("LITELLM_MODEL", "gemini/gemini-3-flash-preview")

    qdrant_host: str = os.getenv("QDRANT_HOST", "localhost")
    qdrant_port: int = int(os.getenv("QDRANT_PORT", "8456"))
    qdrant_collection: str = os.getenv("QDRANT_COLLECTION", "my_books_hybrid")
    qdrant_articles_collection: str = "articles"
    dense_embedding_model: str = os.getenv("DENSE_EMBEDDING_MODEL", "BAAI/bge-m3")
    embedding_allow_download: bool = os.getenv(
        "EMBEDDING_ALLOW_DOWNLOAD",
        "false",
    ).lower() in {
        "1",
        "true",
        "yes",
        "on",
    }
    sparse_embedding_model: str = os.getenv("SPARSE_EMBEDDING_MODEL", "qdrant/bm25")
    late_interaction_embedding_model: str = os.getenv(
        "LATE_INTERACTION_EMBEDDING_MODEL",
        "answerdotai/answerai-colbert-small-v1",
    )
    cors_origins: tuple[str, ...] = tuple(
        origin.strip()
        for origin in os.getenv(
            "BACK_CORS_ORIGINS",
            "http://localhost:8454,http://127.0.0.1:8454",
        ).split(",")
        if origin.strip()
    )

    @property
    def loaded_env_paths(self) -> tuple[Path, Path]:
        return (BASE_DIR.parent / ".env", BASE_DIR / ".env")


settings = Settings()


def ensure_storage_dirs() -> None:
    for directory in (
        settings.pdf_dir,
        settings.md_dir,
        settings.json_dir,
    ):
        directory.mkdir(parents=True, exist_ok=True)
