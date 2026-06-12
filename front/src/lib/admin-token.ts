"use client";

export const adminTokenStorageKey = "products_recommendation_admin_token";

export function getStoredAdminToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(adminTokenStorageKey);
}

export function setStoredAdminToken(token: string) {
  window.localStorage.setItem(adminTokenStorageKey, token);
}

export function clearStoredAdminToken() {
  window.localStorage.removeItem(adminTokenStorageKey);
}
