"use client";

import { useState } from "react";
import JsonView from "@uiw/react-json-view";
import { vscodeTheme } from "@uiw/react-json-view/vscode";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { adminAuthHeaders } from "@/lib/auth";
import { backendUrl } from "@/lib/config";
import { readApiError } from "@/lib/errors";
import { type Article } from "./types";

type PayloadDialogState = {
  isLoading: boolean;
  payload?: unknown;
  error?: string;
};

type Props = {
  article: Article;
};

export function ArticlePayloadButton({ article }: Props) {
  const [dialogState, setDialogState] = useState<PayloadDialogState | null>(
    null,
  );
  const title = article.title || article.product_url || article.id;

  async function openPayload() {
    setDialogState({ isLoading: true });

    try {
      const response = await fetch(`${backendUrl}/articles/${article.id}/payload`, {
        headers: adminAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      const data = (await response.json()) as { payload: unknown };
      setDialogState({ isLoading: false, payload: data.payload });
    } catch (error) {
      setDialogState({
        isLoading: false,
        error:
          error instanceof Error
            ? error.message
            : "Impossible de récupérer le payload.",
      });
    }
  }

  return (
    <>
      <Button
        size="small"
        variant="outlined"
        onClick={openPayload}
        sx={{
          borderRadius: 1,
          fontWeight: 700,
          minWidth: 88,
          textTransform: "none",
        }}
      >
        Payload
      </Button>

      <Dialog
        fullWidth
        maxWidth="lg"
        open={dialogState != null}
        onClose={() => setDialogState(null)}
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: 1,
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: "#f8fafc",
            borderBottom: "1px solid #e2e8f0",
            pr: 3,
          }}
        >
          <Typography component="span" variant="subtitle1" sx={{ fontWeight: 700 }}>
            Payload Qdrant
          </Typography>
          <Typography
            color="text.secondary"
            component="p"
            variant="caption"
            sx={{ mt: 0.5, overflowWrap: "anywhere" }}
          >
            {title}
          </Typography>
        </DialogTitle>

        <DialogContent sx={{ bgcolor: "#111827", p: 0 }}>
          {dialogState?.isLoading ? (
            <Stack
              spacing={2}
              sx={{
                alignItems: "center",
                bgcolor: "background.paper",
                minHeight: 280,
                justifyContent: "center",
              }}
            >
              <CircularProgress size={28} />
              <Typography color="text.secondary" variant="body2">
                Chargement du payload...
              </Typography>
            </Stack>
          ) : dialogState?.error ? (
            <Box sx={{ bgcolor: "background.paper", p: 2 }}>
              <Alert severity="error">{dialogState.error}</Alert>
            </Box>
          ) : (
            <Box
              sx={{
                m: 0,
                maxHeight: "72vh",
                overflow: "auto",
                p: { xs: 1.5, md: 2.5 },
              }}
            >
              <JsonView
                value={dialogState?.payload ?? {}}
                displayDataTypes={false}
                displayObjectSize
                enableClipboard
                indentWidth={20}
                keyName="payload"
                shortenTextAfterLength={160}
                style={{
                  ...vscodeTheme,
                  borderRadius: 4,
                  fontSize: 13,
                  minWidth: "max-content",
                  padding: 12,
                }}
              />
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
          <Button
            onClick={() => setDialogState(null)}
            sx={{ borderRadius: 1, fontWeight: 700, textTransform: "none" }}
          >
            Fermer
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
