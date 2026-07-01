import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "finanzas_session";
const PUBLIC_PATHS = ["/login", "/api/login"];

export function proxy(req: NextRequest) {
  // Si no se configuró una contraseña, la app queda abierta (uso 100% personal/local).
  if (!process.env.APP_PASSWORD) {
    return NextResponse.next();
  }

  const { pathname } = req.nextUrl;

  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  const authed = req.cookies.get(COOKIE_NAME)?.value === "ok";

  if (!authed) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
