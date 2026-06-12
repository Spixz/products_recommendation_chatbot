"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { ArticlePayloadButton } from "./ArticlePayloadButton";
import { type Article } from "./types";

function formatDate(value: Article["createdAt"]) {
  if (!(value instanceof Date)) {
    return "";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

function statusColor(status: string) {
  if (status === "process_done") {
    return "success";
  }

  if (status === "extracting_infos") {
    return "warning";
  }

  return "default";
}

function statusLabel(status: string) {
  if (status === "process_done") {
    return "Indexé";
  }

  if (status === "extracting_infos") {
    return "Extraction";
  }

  if (status === "just_added") {
    return "Ajouté";
  }

  return status;
}

type Props = {
  article: Article;
  isDeleting?: boolean;
  onDelete: (articleId: string) => void;
};

export function ArticleCard({
  article,
  isDeleting,
  onDelete,
}: Props) {
  const hasError = article.error != null;
  const title = article.title || article.product_url;

  return (
    <Card
      variant="outlined"
      sx={{
        bgcolor: "background.paper",
        borderColor: hasError ? "#fca5a5" : "#e2e8f0",
        borderRadius: 1,
        boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
        transition: "border-color 140ms ease, box-shadow 140ms ease, transform 140ms ease",
        "&:hover": {
          borderColor: hasError ? "#ef4444" : "#b6c3d3",
          boxShadow: "0 12px 28px rgba(30, 41, 59, 0.08)",
          transform: "translateY(-1px)",
        },
      }}
    >
      <CardContent sx={{ p: { xs: 1.5, md: 1.75 }, "&:last-child": { pb: { xs: 1.5, md: 1.75 } } }}>
        <Stack spacing={1.25}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{ alignItems: { xs: "stretch", sm: "flex-start" } }}
          >
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                component="h2"
                variant="subtitle1"
                sx={{
                  color: "#172033",
                  fontWeight: 800,
                  lineHeight: 1.25,
                  overflowWrap: "anywhere",
                }}
              >
                {title}
              </Typography>
              <Typography color="text.secondary" variant="caption" sx={{ mt: 0.25 }}>
                {formatDate(article.createdAt)}
              </Typography>
            </Box>

            <Stack
              direction="row"
              spacing={1}
              sx={{
                flexShrink: 0,
                justifyContent: { xs: "flex-end", sm: "flex-start" },
              }}
            >
              <ArticlePayloadButton article={article} />
              <Button
                color="error"
                disabled={isDeleting}
                size="small"
                variant="outlined"
                onClick={() => onDelete(article.id)}
                sx={{
                  borderRadius: 1,
                  fontWeight: 700,
                  minWidth: 96,
                  textTransform: "none",
                }}
              >
                {isDeleting ? "Suppression..." : "Supprimer"}
              </Button>
            </Stack>
          </Stack>

          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
            <Chip
              label={article.category}
              size="small"
              sx={{
                bgcolor: "#f1f5f9",
                borderColor: "#cbd5e1",
                color: "#334155",
                fontWeight: 700,
              }}
              variant="outlined"
            />
            <Chip
              color={statusColor(article.status)}
              label={statusLabel(article.status)}
              size="small"
              variant="outlined"
            />
            {hasError ? (
              <Chip color="error" label="Erreur" size="small" />
            ) : null}
            {article.reference ? (
              <Chip
                label={article.reference}
                size="small"
                sx={{ bgcolor: "#fff", borderColor: "#cbd5e1" }}
                variant="outlined"
              />
            ) : null}
          </Stack>

          {article.authors ? (
            <Typography color="text.secondary" variant="body2">
              {article.authors}
            </Typography>
          ) : null}

          <Link
            href={article.product_url}
            rel="noreferrer"
            target="_blank"
            underline="hover"
            variant="body2"
            sx={{
              color: "#2563eb",
              fontSize: 13,
              overflowWrap: "anywhere",
            }}
          >
            {article.product_url}
          </Link>

          {hasError ? (
            <Typography color="error" variant="caption" sx={{ overflowWrap: "anywhere" }}>
              {JSON.stringify(article.error)}
            </Typography>
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  );
}
