# Problem

Enable clients of a company selling specialized journals to easily find individual articles that match their specific needs, overcoming the limitations of the current word-by-word search.

# Solution

A chatbot capable of performing semantic searches within the database of available articles to recommend the most relevant ones to prospective clients.

# Architecture

![Architecture schema](doc/schema.png)

# Implementation

The administrator connects to a web interface to add articles to the chatbot's database by uploading the PDFs of the new articles, which are then converted to Markdown format.

A LLM generates a summary, tags, and a list of questions for each article.

This metadata is vectorized and stored in Qdrant.

Through a chat interface embedded in an iframe on the company's website via a JS script, the client interacts with a [**deep agent**](https://docs.langchain.com/oss/python/deepagents/overview).

> Communication between the frontend and the agent is powered by [**CopilotKit**](https://github.com/copilotkit/copilotkit) using the [**AG-UI protocol**](https://docs.ag-ui.com/introduction). This protocol allows the frontend to read, react to, and modify the agent's state, while enabling the agent to trigger tools defined in the frontend.

[The agent](back/agents/sales_agent/sales_agent.py#L63) is equipped with a `search_articles` tool, allowing it to query the Qdrant database.

Before performing a search, the agent reformulates the user's query (Query Rewriting) into technical terminology to match the vocabulary used in specialized journals, thereby improving the relevance of the results.

The agent evaluates the responses returned by the tool and provides the client with a list of matching articles, explaining why they are relevant to their issue.

Article ingestion can be automated via the API.

# Search Mechanism

Currently, the company's search engine relies on keyword-matching (word-by-word). The main limitation is that if a user searches using a term that does not appear in either the title or the table of contents, the article will not be returned, even if it perfectly addresses their query.

To solve this, semantic search is used, which focuses on conceptual meaning rather than exact keywords.


Embeddings are used to mathematically represent the meaning of a text, encoding it as a vector.

Comparing the vectors of two different texts makes it possible to compare their underlying meaning. If the vectors are "close" in the vector space, the texts likely cover similar topics. This proximity is measured using distance / similarity functions.

In this project, a summary, a list of tags, and a list of questions addressed by the article are generated for each piece of content available for sale. These elements are concatenated into a single text, and its embedding is generated using BAAI/bge-m3. This vector is then stored in the Qdrant vector database.

When a user submits a search query, the query is rewritten to make it more precise and closer to the specialized vocabulary of the journals. An embedding is then generated for this query and compared to the vectors stored in Qdrant.

Finally, the 5 to 7 articles whose vectors are closest to that of the query are retrieved.

Example:

**User Query:**

> Who is responsible for water infiltration in a co-ownership?
> 

| Similarity | Content |
| --- | --- |
| 0.85 | Moisture issues: role of the co-ownership association |
| 0.76 | Repairing damage caused to private lots by common areas |

The returned results accurately address the user's underlying issue, even though they do not necessarily contain the exact same words.

However, semantic search can be less effective when searching for highly specific terms.

For example:

> article 684 of the Civil Code
> 

In this scenario, the expected result is exactly article 684, and not articles 683 or 685.

To address this limitation, vector search is complemented with keyword-based search. One of the most widely used algorithms for this is BM25.

BM25 relies on word frequency within documents and utilizes an index containing all the words present in the articles. This structure enables very fast searches, even across large document collections.

Consequently, when a user searches, two parallel operations are performed:

- A semantic search (using embeddings)
- A keyword search (using BM25) on the concatenated metadata of each article (summary, tags, and generated questions)

Each method returns a list of articles along with relevance scores.

These two lists are then merged, prioritizing articles that rank well in both search methods.

To achieve this, the Reciprocal Rank Fusion (RRF) algorithm is used, which effectively combines rankings from multiple retrieval systems.

This process yields a final list of results that accounts for both the conceptual meaning of the query and the exact keywords used by the user.

This list is sent to the agent, which selects the most relevant articles and generates a response in Markdown format. The response includes direct links to the articles alongside an explanation justifying the relevance of each recommendation.


# Database & Environment Setup

1. **Create an InstantDB project** on [instantdb.com](https://www.instantdb.com/) or self-host it

2. **Configure your environment variables**:
   * Set `NEXT_PUBLIC_INSTANT_APP_ID` in:
     * `products_recommendation_chatbot/back/.env` (for development)
     * `products_recommendation_chatbot/docker-compose.yml` (for production)
   * Set `INSTANT_APP_ADMIN_TOKEN` in `back/.env`
   * Set `GEMINI_API_KEY` and `ADMIN_PASSWORD` (used for the admin dashboard password) in `back/.env`

---

### Run in Production

#### URLs
* **Frontend:** http://localhost:8454
* **Backend:** http://localhost:8455

#### Run
```bash
docker compose up --build
```

#### Mounted Volumes
```text
./back/api/articles/storage:/app/api/articles/storage
```

---

### Run in Development

#### URL
* **Qdrant Dashboard:** http://localhost:8456/dashboard

#### Run
1. Start Qdrant only:
   ```bash
   docker compose -f docker-compose.dev.yml up -d
   ```

2. Start the Backend:
   ```bash
   cd back
   uv run python -m api.main
   ```

3. Start the Frontend:
   ```bash
   cd front
   npm run dev
   ```