/* eslint-disable @typescript-eslint/no-unused-vars */
import { type NextRequest, NextResponse } from "next/server";
import jwt, { JwtPayload } from "jsonwebtoken";

export const TOKEN_KEY = "access-token-plasmodocking";

// Rotas públicas e de autenticação
const PUBLIC_ROUTES = new Set(["/", "/about"]);
const AUTH_ROUTES = new Set(["/auth/login", "/auth/signup"]);
const STATIC_AND_API_PATTERNS = [
  /^\/api\//,
  /^\/ _next\//,
  /\.(ico|png|jpg|jpeg|svg|txt)$/,
  /^\/favicon\.ico$/,
  /^\/sitemap\.xml$/,
  /^\/robots\.txt$/,
];
const DEFAULT_REDIRECT = "/";

function isTokenValid(token?: string): boolean {
  if (!token) return false;
  try {
    const { exp } = jwt.decode(token) as JwtPayload;
    return typeof exp === 'number' && exp > Date.now() / 1000;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const { pathname, origin } = request.nextUrl;
  const token = request.cookies.get(TOKEN_KEY)?.value;
  const authenticated = isTokenValid(token);

  // Ignorar rotas estáticas e API
  for (const pattern of STATIC_AND_API_PATTERNS) {
    if (pattern.test(pathname)) {
      return NextResponse.next();
    }
  }

  // Usuário autenticado
  if (authenticated) {
    // Bloquear acesso às páginas de auth se já logado
    if (AUTH_ROUTES.has(pathname)) {
      return NextResponse.redirect(`${origin}${DEFAULT_REDIRECT}`);
    }
    return NextResponse.next();
  }

  // Usuário não autenticado
  // Permitir apenas rotas públicas e de auth
  if (PUBLIC_ROUTES.has(pathname) || AUTH_ROUTES.has(pathname)) {
    return NextResponse.next();
  }

  // Qualquer outra rota exige autenticação
  const loginUrl = new URL("/auth/login", origin);
  loginUrl.searchParams.set("from", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    // Aplicar middleware a todas as rotas, exceto as estáticas e API
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
