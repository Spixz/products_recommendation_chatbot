"use client";

import { useState } from "react";
import { db } from "@/lib/db";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AddArticleForm } from "../articles/AddArticleForm";
import { ArticleList } from "../articles/ArticleList";
import {
  defaultArticleFilters,
  type ArticleFiltersState,
} from "../articles/types";
import { ChatbotWidget } from "../../../chatbot/chatbot_component/ChatbotWidget";
import { clearStoredAdminToken } from "@/lib/admin-token";

export function Dashboard() {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [filters, setFilters] =
    useState<ArticleFiltersState>(defaultArticleFilters);
  const { isLoading, error, data, canLoadNextPage, loadNextPage } =
    db.useInfiniteQuery({
      articles: {
        $: {
          limit: 20,
          order: {
            createdAt: "desc",
          },
        },
      },
    });

  async function signOut() {
    clearStoredAdminToken();
    await db.auth.signOut();
  }

  if (isLoading) {
    return (
      <Box component="main" sx={{ minHeight: "100vh", p: 3 }}>
        <LinearProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box component="main" sx={{ minHeight: "100vh", p: 3 }}>
        <Alert severity="error">Erreur InstantDB: {error.message}</Alert>
      </Box>
    );
  }

  const { articles } = data;
  const errorCount = articles.filter((article) => article.error != null).length;
  const pendingCount = articles.filter(
    (article) => article.status !== "process_done" && article.error == null,
  ).length;

  return (
    <Box
      component="main"
      sx={{
        bgcolor: "#f3f5f8",
        color: "#172033",
        minHeight: "100vh",
        px: { xs: 1.5, md: 3 },
        py: { xs: 1.5, md: 2.5 },
      }}
    >
      <Stack
        spacing={2}
        sx={{
          maxWidth: 1480,
          minHeight: "calc(100vh - 40px)",
          mx: "auto",
          width: "100%",
        }}
      >
        <Box
          component="header"
          sx={{
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "#dbe2ec",
            borderRadius: 1,
            boxShadow: "0 18px 48px rgba(30, 41, 59, 0.08)",
            p: { xs: 2, md: 2.5 },
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            sx={{
              alignItems: { xs: "stretch", md: "flex-start" },
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                component="h1"
                sx={{
                  fontSize: { xs: 24, md: 30 },
                  fontWeight: 800,
                  letterSpacing: 0,
                  lineHeight: 1.15,
                }}
              >
                Administration des articles
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ mt: 0.75, maxWidth: 680 }}
                variant="body2"
              >
                Suivi des ingestions PDF, contrôle des statuts et inspection des
                payloads Qdrant.
              </Typography>
            </Box>

            <Stack
              direction="row"
              spacing={1}
              sx={{ justifyContent: { xs: "flex-start", md: "flex-end" } }}
            >
              <Button
                variant="contained"
                onClick={() => setIsAddOpen((current) => !current)}
                sx={{
                  borderRadius: 1,
                  boxShadow: "none",
                  fontWeight: 700,
                  minWidth: 116,
                  textTransform: "none",
                }}
              >
                {isAddOpen ? "Fermer" : "Ajouter"}
              </Button>
              <Button
                color="inherit"
                variant="outlined"
                onClick={signOut}
                sx={{
                  borderColor: "#cbd5e1",
                  borderRadius: 1,
                  fontWeight: 700,
                  textTransform: "none",
                }}
              >
                Déconnexion
              </Button>
            </Stack>
          </Stack>

          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{
              flexWrap: "wrap",
              mt: 2.25,
            }}
          >
            <Chip
              label={`${pendingCount} en cours`}
              sx={{ bgcolor: "#fff7ed", color: "#9a3412", fontWeight: 700 }}
            />
            <Chip
              label={`${errorCount} erreurs`}
              sx={{ bgcolor: "#fef2f2", color: "#b91c1c", fontWeight: 700 }}
            />
          </Stack>
        </Box>

        <AddArticleForm open={isAddOpen} onClose={() => setIsAddOpen(false)} />

        <ArticleList
          articles={articles}
          canLoadNextPage={canLoadNextPage}
          filters={filters}
          loadNextPage={loadNextPage}
          onFiltersChange={setFilters}
        />
      </Stack>
      <ChatbotWidget />
    </Box>
  );
}
