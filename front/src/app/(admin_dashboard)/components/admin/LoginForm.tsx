"use client";

import { useEffect, useState, type SubmitEvent } from "react";
import { db } from "@/lib/db";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import {
  clearStoredAdminToken,
  getStoredAdminToken,
  setStoredAdminToken,
} from "@/lib/admin-token";
import { backendUrl } from "@/lib/config";
import { readApiError } from "@/lib/errors";

export function LoginForm() {
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRestoring, setIsRestoring] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getStoredAdminToken();
    if (!token) {
      setIsRestoring(false);
      return;
    }

    db.auth
      .signInWithToken(token)
      .catch(() => {
        clearStoredAdminToken();
      })
      .finally(() => {
        setIsRestoring(false);
      });
  }, []);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`${backendUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      const data = (await response.json()) as { token: string };
      setStoredAdminToken(data.token);
      await db.auth.signInWithToken(data.token);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Connexion impossible.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Box
      component="main"
      sx={{
        alignItems: "center",
        bgcolor: "#f6f7f9",
        display: "flex",
        justifyContent: "center",
        minHeight: "100vh",
        p: 2,
      }}
    >
      <Paper
        component="form"
        elevation={0}
        variant="outlined"
        onSubmit={handleSubmit}
        sx={{ borderRadius: 1, maxWidth: 420, p: 3, width: "100%" }}
      >
        <Stack spacing={2}>
          <Box>
            <Typography component="h1" variant="h5" sx={{ fontWeight: 800 }}>
              Admin articles
            </Typography>
            <Typography color="text.secondary" variant="body2">
              Mot de passe requis pour accéder au dashboard.
            </Typography>
          </Box>

          {error ? <Alert severity="error">{error}</Alert> : null}

          <TextField
            autoFocus
            disabled={isSubmitting || isRestoring}
            fullWidth
            label="Mot de passe"
            required
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <Button
            disabled={isSubmitting || isRestoring}
            type="submit"
            variant="contained"
          >
            {isRestoring
              ? "Restauration..."
              : isSubmitting
                ? "Connexion..."
                : "Connexion"}
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
