import { NextResponse, type NextRequest } from "next/server";
import { SURVEY_MODE } from "@/app/lib/survey-mode";

/**
 * Survey mode: "/" shows the questionnaire, the other public pages lead back to
 * it and their APIs are gone. /admin, /api/admin, /api/survey and the payment
 * webhook are not matched below, so they stay reachable.
 */
export function proxy(request: NextRequest) {
  if (!SURVEY_MODE) return NextResponse.next();
  const { pathname } = request.nextUrl;
  if (pathname === "/") return NextResponse.rewrite(new URL("/enquete", request.url));
  if (pathname.startsWith("/api/")) return NextResponse.json({ message: "Indisponible." }, { status: 404 });
  return NextResponse.redirect(new URL("/", request.url), 307);
}

export const config = {
  matcher: [
    "/",
    "/inscription/:path*",
    "/conditions/:path*",
    "/faq/:path*",
    "/galerie/:path*",
    "/vote/:path*",
    "/api/register",
    "/api/stats",
    "/api/verification/:path*",
    "/api/vote/:path*",
  ],
};
