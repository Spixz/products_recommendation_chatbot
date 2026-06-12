import json
import os
from typing import Any

from litellm import completion

from api.articles.schemas import ExtractedArticleInfo
from settings import settings


def extract_infos(article_markdown: str, output_schema: dict[str, Any]) -> dict[str, Any]:
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is missing from the environment")

    os.environ["GEMINI_API_KEY"] = settings.gemini_api_key
    prompt = settings.prompt_path.read_text(encoding="utf-8")

    response = completion(
        model=settings.litellm_model,
        messages=[
            {"role": "system", "content": prompt},
            {"role": "user", "content": article_markdown},
        ],
        response_format={"type": "json_object", "response_schema": output_schema},
    )

    content = response.choices[0].message.content
    if not content:
        raise RuntimeError("LiteLLM returned an empty response")

    parsed = json.loads(content)
    return ExtractedArticleInfo.model_validate(parsed).model_dump()

