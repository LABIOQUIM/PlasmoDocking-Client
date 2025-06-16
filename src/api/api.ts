import { getCookie } from "@/utils/setCookie";
import Axios, { AxiosRequestConfig, AxiosError } from "axios";
import { useAuthStore } from "@/store/auth-store";

const api = Axios.create({
  baseURL: process.env.NEXT_PUBLIC_API,
  timeout: 10000, // 10 seconds
});

// Interceptor de requisição - adiciona token
api.interceptors.request.use(async (config) => {
  const token = await getCookie();
  if (token) {
    config.headers.Authorization = `Bearer ${token.value}`;
  }
  return config;
});

// Interceptor de resposta - verifica token expirado
api.interceptors.response.use(
  (response) => {
    // Se a resposta for bem-sucedida, apenas retorna
    return response;
  },
  (error: AxiosError) => {
    // Verifica se o erro é de autenticação (token expirado)
    if (error.response?.status === 401) {
      console.log("Token expirado ou inválido. Fazendo logout...");
      
      // Chama a função logout do store
      const { logout } = useAuthStore.getState();
      logout();
      
      // Opcional: mostrar mensagem para o usuário
      if (typeof window !== 'undefined') {
        // Você pode substituir por um toast/notification mais elegante
        alert("Sua sessão expirou. Você será redirecionado para a página de login.");
      }
    }
    
    // Rejeita a promise para que o erro seja tratado normalmente
    return Promise.reject(error);
  }
);

export const customInstance = <T>(config: AxiosRequestConfig): Promise<T> => {
  const source = Axios.CancelToken.source();
  const promise = api({ ...config, cancelToken: source.token }).then(
    ({ data }) => data
  );

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  promise.cancel = () => {
    source.cancel("Query was cancelled by React Query");
  };

  return promise;
};

export default api;