import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.articles.routes import router as article_router
from api.auth.routes import router as auth_router
from settings import settings

from ag_ui_langgraph import add_langgraph_fastapi_endpoint
from copilotkit import LangGraphAGUIAgent
from agents.sales_agent.sales_agent import create_sales_agent


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)


app = FastAPI(title="Products recommendation article ingestion API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(auth_router)
app.include_router(article_router)

add_langgraph_fastapi_endpoint(
    app=app,
    agent=LangGraphAGUIAgent(
        name="sales_agent",
        description="Conseiller commercial d'articles issues de magazines",
        graph=create_sales_agent(),
    ),
    path="/copilotkit",
)
