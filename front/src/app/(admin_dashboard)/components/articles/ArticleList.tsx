"use client";

import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { adminAuthHeaders } from "@/lib/auth";
import { backendUrl } from "@/lib/config";
import { readApiError } from "@/lib/errors";
import { ArticleCard } from "./ArticleCard";
import { ArticleFilters } from "./ArticleFilters";
import {
  defaultArticleFilters,
  type Article,
  type ArticleFiltersState,
} from "./types";

type Props = {
  articles: Article[];
  canLoadNextPage?: boolean;
  isLoadingMore?: boolean;
  loadNextPage?: () => void;
  filters: ArticleFiltersState;
  onFiltersChange: (filters: ArticleFiltersState) => void;
};

type Toast = {
  severity: "success" | "error";
  message: string;
};

function filterArticles(articles: Article[], filters: ArticleFiltersState) {
  return articles.filter((article) => {
    if (filters.category && article.category !== filters.category) {
      return false;
    }

    if (filters.status && article.status !== filters.status) {
      return false;
    }

    if (filters.onlyErrors && article.error == null) {
      return false;
    }

    return true;
  });
}

export function ArticleList({
  articles,
  canLoadNextPage,
  isLoadingMore,
  loadNextPage,
  filters,
  onFiltersChange,
}: Props) {
  const [deletingArticleIds, setDeletingArticleIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [toast, setToast] = useState<Toast | null>(null);
  const filteredArticles = filterArticles(articles, filters);
  const hasFilters = JSON.stringify(filters) !== JSON.stringify(defaultArticleFilters);

  async function deleteArticle(articleId: string) {
    setDeletingArticleIds((current) => new Set(current).add(articleId));

    try {
      const response = await fetch(`${backendUrl}/articles/${articleId}`, {
        method: "DELETE",
        headers: adminAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      setToast({ severity: "success", message: "Article supprimé." });
    } catch (error) {
      setToast({
        severity: "error",
        message:
          error instanceof Error
            ? error.message
            : "La suppression de l'article a échoué.",
      });
    } finally {
      setDeletingArticleIds((current) => {
        const next = new Set(current);
        next.delete(articleId);
        return next;
      });
    }
  }

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "#dbe2ec",
          borderRadius: 1,
          boxShadow: "0 18px 48px rgba(30, 41, 59, 0.08)",
          display: "flex",
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
        }}
      >
        <Stack sx={{ flex: 1, minHeight: 0 }}>
          <Box
            sx={{
              borderBottom: "1px solid",
              borderColor: "#e2e8f0",
              bgcolor: "#fbfcfe",
              p: { xs: 1.5, md: 2 },
            }}
          >
            <Stack spacing={1.5}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1}
                sx={{
                  alignItems: { xs: "flex-start", sm: "center" },
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Typography component="h2" variant="h6">
                    Articles
                  </Typography>
                  <Typography color="text.secondary" variant="body2">
                    {filteredArticles.length} affichés sur {articles.length} chargés
                  </Typography>
                </Box>
              </Stack>

              <ArticleFilters filters={filters} onChange={onFiltersChange} />
            </Stack>
          </Box>

          {isLoadingMore ? <LinearProgress /> : null}

          <Stack
            spacing={1.5}
            sx={{
              bgcolor: "#f8fafc",
              flex: 1,
              minHeight: 0,
              overflow: "auto",
              p: { xs: 1.25, md: 1.75 },
            }}
          >
            {filteredArticles.length === 0 ? (
              <Alert severity="info">
                {hasFilters
                  ? "Aucun article ne correspond aux filtres."
                  : "Aucun article pour le moment."}
              </Alert>
            ) : (
              filteredArticles.map((article) => (
                <ArticleCard
                  article={article}
                  isDeleting={deletingArticleIds.has(article.id)}
                  key={article.id}
                  onDelete={deleteArticle}
                />
              ))
            )}

            {canLoadNextPage ? (
              <Button
                fullWidth
                variant="outlined"
                onClick={loadNextPage}
                disabled={isLoadingMore}
                sx={{ borderRadius: 1, textTransform: "none" }}
              >
                Charger plus
              </Button>
            ) : articles.length > 0 ? (
              <Typography
                color="text.secondary"
                variant="caption"
                sx={{ py: 1, textAlign: "center" }}
              >
                Tous les articles chargés.
              </Typography>
            ) : null}
          </Stack>
        </Stack>
      </Paper>

      <Snackbar
        open={toast != null}
        autoHideDuration={5000}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        onClose={() => setToast(null)}
      >
        {toast ? (
          <Alert
            severity={toast.severity}
            variant="filled"
            onClose={() => setToast(null)}
          >
            {toast.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </>
  );
}
