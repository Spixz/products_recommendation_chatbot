"use client";

import { getStoredAdminToken } from "./admin-token";

export function adminAuthHeaders(): Record<string, string> {
  const token = getStoredAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
