import os
from pathlib import Path
import logging


from copilotkit import CopilotKitMiddleware
from deepagents import create_deep_agent
from langchain_core.tools import tool
from langgraph.checkpoint.memory import MemorySaver

from commons.qdrant_utils import (
    ArticleSearchToolResponse,
    query_article_collection,
)
from settings import settings


PROMPT_PATH = Path(__file__).resolve().parent / "prompts" / "conseil.txt"
logger = logging.getLogger(__name__)


def require_gemini_api_key() -> None:
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is missing from the environment")

    os.environ["GEMINI_API_KEY"] = settings.gemini_api_key


@tool(parse_docstring=True)
def search_articles(query: str, limit: int = 7) -> ArticleSearchToolResponse:
    """Recherche des articles Edilaix dans la base vectorielle.

    Args:
        query: Requête reformulée avec les termes juridiques et métier pertinents.
        limit: Nombre maximum d'articles à retourner.

    Returns:
        {
            "status": Literal["success", "error"],
            "message"?: str,
            "results"?: list[ArticleSearchResult],
        }
    """
    try:
        results = query_article_collection(query=query, limit=limit)
        return {
            "status": "success",
            "message": f"{len(results)} article(s) trouvé(s).",
            "results": results,
        }
    except Exception:
        logger.exception("search_articles failed")
        return {
            "status": "error",
            "message": "La recherche d'articles est momentanément indisponible.",
        }


def create_sales_agent():
    require_gemini_api_key()
    instructions = PROMPT_PATH.read_text(encoding="utf-8")

    return create_deep_agent(
        name="sales_agent",
        model="google_genai:gemini-3-flash-preview",
        tools=[search_articles],
        middleware=[CopilotKitMiddleware()],
        checkpointer=MemorySaver(),
        system_prompt=instructions,
    )
