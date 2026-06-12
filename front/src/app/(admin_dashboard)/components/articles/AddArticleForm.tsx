"use client";

import { useRef, useState, type DragEvent, type SubmitEvent } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Collapse from "@mui/material/Collapse";
import Paper from "@mui/material/Paper";
import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { adminAuthHeaders } from "@/lib/auth";
import { backendUrl } from "@/lib/config";
import { readApiError } from "@/lib/errors";

type Props = {
  open: boolean;
  onClose: () => void;
};

type Toast = {
  severity: "success" | "error";
  message: string;
};

export function AddArticleForm({ open, onClose }: Props) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [productUrl, setProductUrl] = useState("");
  const [title, setTitle] = useState("");
  const [reference, setReference] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  function resetForm() {
    setProductUrl("");
    setTitle("");
    setReference("");
    setFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function selectFile(selectedFile: File | undefined) {
    if (!selectedFile) {
      return;
    }

    setFile(selectedFile);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files[0]);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) {
      setToast({ severity: "error", message: "Sélectionne un fichier PDF." });
      return;
    }

    const formData = new FormData();
    formData.set("product_url", productUrl.trim());
    formData.set("title", title.trim());
    formData.set("reference", reference.trim());
    formData.set("file", file);

    setIsSubmitting(true);

    try {
      const response = await fetch(`${backendUrl}/articles`, {
        method: "POST",
        headers: adminAuthHeaders(),
        body: formData,
      });

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      resetForm();
      setToast({
        severity: "success",
        message: "Article ajouté. Le traitement continue en arrière-plan.",
      });
      onClose();
    } catch (error) {
      setToast({
        severity: "error",
        message: error instanceof Error ? error.message : "Erreur inconnue.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Collapse in={open} unmountOnExit>
        <Paper
          component="form"
          elevation={0}
          variant="outlined"
          onSubmit={handleSubmit}
          sx={{ borderRadius: 1, p: 2 }}
        >
          <Stack spacing={2}>
            <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 700 }}>
              Ajouter un article
            </Typography>

            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <TextField
                required
                fullWidth
                label="URL article"
                size="small"
                type="url"
                value={productUrl}
                onChange={(event) => setProductUrl(event.target.value)}
              />
              <TextField
                required
                fullWidth
                label="Titre"
                size="small"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
              <TextField
                required
                fullWidth
                label="Référence"
                size="small"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
              />
            </Stack>

            <Box
              onDragLeave={() => setIsDragging(false)}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDrop={handleDrop}
              sx={{
                alignItems: "center",
                border: "1px dashed",
                borderColor: isDragging ? "primary.main" : "divider",
                bgcolor: isDragging ? "action.hover" : "background.default",
                borderRadius: 1,
                display: "flex",
                gap: 1.5,
                justifyContent: "space-between",
                minHeight: 74,
                px: 2,
                py: 1.5,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {file ? file.name : "Glisse le PDF ici"}
                </Typography>
                <Typography color="text.secondary" variant="caption">
                  PDF envoyé à l'API RAG pour stockage et traitement.
                </Typography>
              </Box>

              <Button
                size="small"
                variant="outlined"
                onClick={() => fileInputRef.current?.click()}
              >
                Sélectionner
              </Button>
              <input
                ref={fileInputRef}
                hidden
                accept="application/pdf,.pdf"
                type="file"
                onChange={(event) => selectFile(event.target.files?.[0])}
              />
            </Box>

            <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
              <Button color="inherit" onClick={onClose}>
                Annuler
              </Button>
              <Button disabled={isSubmitting} type="submit" variant="contained">
                {isSubmitting ? "Ajout..." : "Ajouter"}
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Collapse>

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
