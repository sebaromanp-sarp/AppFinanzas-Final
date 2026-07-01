import { cookies } from "next/headers";

const COOKIE_NAME = "finanzas_session";

export async function isAuthenticated() {
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value === "ok";
}

export async function setAuthCookie() {
  const store = await cookies();
  store.set(COOKIE_NAME, "ok", {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 días
  });
}

export async function clearAuthCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
