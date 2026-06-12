from sentence_transformers import SentenceTransformer
from huggingface_hub.errors import LocalEntryNotFoundError

from settings import settings

qdrant_host = settings.qdrant_host
qdrant_port = settings.qdrant_port
collection_name = settings.qdrant_collection
dense_embedding_model = settings.dense_embedding_model

try:
    encoder = SentenceTransformer(dense_embedding_model, local_files_only=True)
except (OSError, LocalEntryNotFoundError):
    if not settings.embedding_allow_download:
        raise
    encoder = SentenceTransformer(dense_embedding_model, local_files_only=False)

sparse_embedding_model = settings.sparse_embedding_model
late_interaction_embedding_model = settings.late_interaction_embedding_model
