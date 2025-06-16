
import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import axios from "axios"
import setCookie, { clearAuthCookies } from "@/utils/setCookie"
import { UserOut } from "@/api/generate/plasmoDockingAPI.schemas"



export interface LoginResponseDto { access_token: string, token_type: string }

interface AuthState {
  loginResponse: LoginResponseDto | null
  userProfile: UserOut | null
  setLoginResponse: (data: LoginResponseDto) => Promise<void>
  setUserProfile: (profile: UserOut) => void
  logout: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      loginResponse: null,
      userProfile: null,
      setLoginResponse: async (data: LoginResponseDto) => {
        console.log("data: ",data);
        
        if (data.access_token) {
          set({ loginResponse: data })
          setCookie(data.access_token)
          try {
            const response = await axios.get<UserOut>(`${process.env.NEXT_PUBLIC_API}/auth/profile`, {
              headers: {
                Authorization: `Bearer ${data.access_token}`,
              },
              timeout: 10000, // 10 seconds timeout
            })
            set({ userProfile: response.data })
          } catch (error) {
            if (axios.isAxiosError(error)) {
              if (error.code === "ECONNABORTED") {
                console.error("Request timed out when fetching user profile")
              } else {
                console.error("Failed to fetch user profile:", error.response?.data || error.message)
              }
            } else {
              console.error("An unexpected error occurred:", error)
            }
          }
        } else {
          console.error("Access token is missing in the login response")
        }
      },
      setUserProfile: (profile: UserOut) => set({ userProfile: profile }),
      logout: () => {
        set({ loginResponse: null, userProfile: null })
        clearAuthCookies()
        // Redirecionar para a página inicial
        if (typeof window !== 'undefined') {
          window.location.href = '/'
        }
      },
      isAuthenticated: () => !!get().loginResponse?.access_token,
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

