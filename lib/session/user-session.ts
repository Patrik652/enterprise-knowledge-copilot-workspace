import { cookies } from "next/headers";

import type { Language, Role, Theme } from "../types";

export const SESSION_COOKIE_KEYS = {
  auth: "ekcw-auth",
  name: "ekcw-name",
  role: "ekcw-role",
  language: "ekcw-language",
  theme: "ekcw-theme",
} as const;

export interface UserSession {
  authenticated: true;
  name: string;
  role: Role;
  language: Language;
  theme: Theme;
}

export async function getUserSession(): Promise<UserSession | null> {
  const store = await cookies();
  if (store.get(SESSION_COOKIE_KEYS.auth)?.value !== "1") {
    return null;
  }

  const role = store.get(SESSION_COOKIE_KEYS.role)?.value === "admin" ? "admin" : "employee";
  const theme = store.get(SESSION_COOKIE_KEYS.theme)?.value === "dark" ? "dark" : "light";
  const language = store.get(SESSION_COOKIE_KEYS.language)?.value === "en" ? "en" : "sk";
  const name = store.get(SESSION_COOKIE_KEYS.name)?.value || "Lucia Kováčová";

  return {
    authenticated: true,
    name,
    role,
    language,
    theme,
  };
}
