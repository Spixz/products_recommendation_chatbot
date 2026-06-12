Lancer le docker (qdrant)
`docker compose -f docker-compose.dev.yml up -d`

Lancer l'api d'ingestion
`cd back && uv run python -m api.main`

Lancer le front
`cd front && npm run dev`

Lancer l'ingestion manuel d'un article
`cd back && uv run python -m api.articles.tools.ingest_article_from_complete_pdf ...`


### Dashboard
[APP (http://localhost:8454/)](http://localhost:8454/)

[InstantDB (cloud)](https://www.instantdb.com/dash?s=main&app=d961abb3-53a5-4e8e-9377-e1100817a26e&t=explorer&ns=articles)

[Qdrant (http://localhost:8456/dashboard)](http://localhost:8456/dashboard#/collections)
