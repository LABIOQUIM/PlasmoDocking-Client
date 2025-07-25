import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import setCookie, { clearAuthCookies } from "@/utils/setCookie"
import { UserOut } from "@/api/generate/plasmoDockingAPI.schemas"

export interface LoginResponseDto { 
  access_token: string; 
  token_type: string; 
}

interface AuthState {
  loginResponse: LoginResponseDto | null;
  userProfile: UserOut | null;
  setLoginResponse: (data: LoginResponseDto) => Promise<void>;
  setUserProfile: (profile: UserOut) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      loginResponse: null,
      userProfile: null,
      setLoginResponse: async (data: LoginResponseDto) => {
        console.log("data: ", data);
        if (data.access_token) {
          set({ loginResponse: data });
          setCookie(data.access_token);
        } else {
          console.error("Access token is missing in the login response");
        }
      },
      setUserProfile: (profile: UserOut) => set({ userProfile: profile }),
      logout: () => {
        // Limpar o estado do Zustand
        set({ loginResponse: null, userProfile: null });
        
        // // Remover o cookie access-token-plasmodocking
        // if (typeof document !== 'undefined') {
        //   document.cookie = 'access-token-plasmodocking=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        // }
        
        // // Chamar a função existente para limpar outros cookies
        clearAuthCookies();
        
        // Redirecionar para a página inicial
        // if (typeof window !== 'undefined') {
        //   window.location.href = '/';
        // }
      },
      isAuthenticated: () => !!get().loginResponse?.access_token,
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
)