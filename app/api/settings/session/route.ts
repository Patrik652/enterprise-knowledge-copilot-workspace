import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { SESSION_COOKIE_KEYS } from "../../../../lib/session/user-session";

function safeReturnTo(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value.startsWith("/")) {
    return "/workspace";
  }

  return value;
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "login");
  const role = formData.get("role") === "admin" ? "admin" : "employee";
  const theme = formData.get("theme") === "dark" ? "dark" : "light";
  const language = formData.get("language") === "en" ? "en" : "sk";
  const name =
    typeof formData.get("name") === "string" && formData.get("name")?.toString().trim()
      ? String(formData.get("name"))
      : role === "admin"
        ? "Tomáš Moravec"
        : "Lucia Kováčová";
  const returnTo = safeReturnTo(formData.get("returnTo"));
  const cookieStore = await cookies();

  const response = NextResponse.redirect(new URL(returnTo, request.url));

  if (intent === "logout") {
    response.cookies.delete(SESSION_COOKIE_KEYS.auth);
    response.cookies.delete(SESSION_COOKIE_KEYS.name);
    response.cookies.delete(SESSION_COOKIE_KEYS.role);
    response.cookies.delete(SESSION_COOKIE_KEYS.language);
    response.cookies.delete(SESSION_COOKIE_KEYS.theme);
    return response;
  }

  response.cookies.set(SESSION_COOKIE_KEYS.auth, "1", { httpOnly: true, sameSite: "lax" });
  response.cookies.set(SESSION_COOKIE_KEYS.name, name, { httpOnly: true, sameSite: "lax" });
  response.cookies.set(SESSION_COOKIE_KEYS.role, role, { httpOnly: true, sameSite: "lax" });
  response.cookies.set(
    SESSION_COOKIE_KEYS.theme,
    typeof formData.get("theme") === "string"
      ? theme
      : cookieStore.get(SESSION_COOKIE_KEYS.theme)?.value ?? "light",
    { httpOnly: true, sameSite: "lax" },
  );
  response.cookies.set(
    SESSION_COOKIE_KEYS.language,
    typeof formData.get("language") === "string"
      ? language
      : cookieStore.get(SESSION_COOKIE_KEYS.language)?.value ?? "sk",
    { httpOnly: true, sameSite: "lax" },
  );

  return response;
}
