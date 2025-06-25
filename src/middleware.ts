/* eslint-disable @typescript-eslint/no-unused-vars */
import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

export const TOKEN_KEY = "access-token-plasmodocking"

// Rotas que podem ser acessadas sem autenticação
const PUBLIC_ROUTES = ["/", "/about"]

// Rotas de autenticação que usuários logados NÃO podem acessar
const AUTH_ROUTES = ["/auth/login", "/auth/singup"]

function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwt.decode(token) as jwt.JwtPayload | null
    if (!decoded || !decoded.exp) {
      return true
    }
    const currentTime = Math.floor(Date.now() / 1000)
    return decoded.exp < currentTime
  } catch (error) {
    return true
  }
}

export async function middleware(request: NextRequest) {
  const token = request.cookies.get(TOKEN_KEY)?.value
  const { pathname } = request.nextUrl
  
  console.log('====================================');
  console.log('Token:', token);
  console.log('Pathname:', pathname);
  console.log('====================================');

  // Verificar se o token é válido
  const isAuthenticated = token && !isTokenExpired(token)
  console.log(isAuthenticated);
  

  // Se o usuário está autenticado
  if (isAuthenticated || token) {
    // Se tentar acessar páginas de auth, redirecionar para dashboard
    if (AUTH_ROUTES.includes(pathname)) {
      return NextResponse.redirect(new URL("/", request.url))
    }
    
    // Permitir acesso a todas as outras páginas
    return NextResponse.next()
  }

  // Se o usuário NÃO está autenticado
  else {
    // Permitir acesso apenas às rotas públicas e de auth
    if (PUBLIC_ROUTES.includes(pathname) || AUTH_ROUTES.includes(pathname)) {
      return NextResponse.next()
    }
    
    // Redirecionar para login se tentar acessar rota protegida
    return NextResponse.redirect(new URL("/", request.url))
  }
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
}