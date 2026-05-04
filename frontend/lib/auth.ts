import type { Role } from "./api";

export type CurrentUser = {
  role: Role;
  id: string;
  name: string;
};

const KEY = "currentUser";

export function getCurrentUser(): CurrentUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CurrentUser;
  } catch {
    return null;
  }
}

export function setCurrentUser(user: CurrentUser): void {
  window.localStorage.setItem(KEY, JSON.stringify(user));
}

export function clearCurrentUser(): void {
  window.localStorage.removeItem(KEY);
}
