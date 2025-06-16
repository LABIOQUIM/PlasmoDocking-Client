"use server"

import { cookies } from "next/headers"
import { TOKEN_KEY } from "@/middleware"

const setCookie = async (access_token: string) => {
  const cookiesData = await cookies()
  cookiesData.set({
    name: TOKEN_KEY,
    value: access_token,
    httpOnly: true,
    path: "/",
    secure: true,
    sameSite: "strict",
  })
}

export const clearAuthCookies = async () => {
  const cookieStore = await cookies()
  cookieStore.delete(TOKEN_KEY)
}

export const getCookie = async () => {
  const cookieStore = await cookies()
  return cookieStore.get(TOKEN_KEY)
}

export default setCookie;
