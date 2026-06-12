export async function readApiError(response: Response) {
  const payload = await response.json().catch(() => null);
  return payload?.detail || payload?.error || "La requête API a échoué.";
}
