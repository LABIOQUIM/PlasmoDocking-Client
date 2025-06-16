/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from 'next/navigation';
import Alert from "@/components/plasmodocking/Alerts/Alert";
import { useTranslations } from 'next-intl';
import Footer from "@/components/plasmodocking/Footer/Footer";
import { LoginResponseDto, useAuthStore } from "@/store/auth";
import { useLoginAuthLoginPost } from "@/api/generate/auth/auth";

// Schema de validação
const loginAuthLoginPostBody = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha é obrigatória")
});

type LoginFormData = z.infer<typeof loginAuthLoginPostBody>;

interface AlertType {
  type: 'success' | 'error';
  message: string;
}

const SignIn: React.FC = () => {
  const router = useRouter();
  const t = useTranslations('SignIn');
  const [alert, setAlert] = useState<AlertType | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const { setLoginResponse, setUserProfile } = useAuthStore();
  const { mutateAsync, isPending } = useLoginAuthLoginPost();

  // Configuração do React Hook Form com Zod
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginAuthLoginPostBody),
    mode: "onBlur"
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      // Limpa alertas anteriores
      setAlert(null);
      
      const userData = await mutateAsync({ data }) as LoginResponseDto & { user: any };
      await setLoginResponse({access_token: userData.access_token, token_type: userData.token_type} as LoginResponseDto);
      await setUserProfile(userData.user);

      // Mostra sucesso antes de redirecionar
      setAlert({
        type: 'success',
        message: 'Login realizado com sucesso!'
      });
      
      // Redireciona após um breve delay
      setTimeout(() => {
        router.push('/');
      }, 1000);
      
    } catch (error) {
      console.error('Erro no login:', error);
      setAlert({
        type: 'error',
        message: 'Falha na autenticação. Verifique suas credenciais.',
      });
    }
  };

  return (
    <div className="bg-white flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <h2 className="mt-3 text-center text-2xl font-bold leading-9 tracking-tight text-gray-900">
          {t('title')}
        </h2>
        
        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              {...register("email")}
              id="email"
              name="email"
              type="email"
              placeholder={t('emailPlaceholder')}
              disabled={isSubmitting || isPending}
              className={errors.email ? "border-red-500" : ""}
            />
            {errors.email && (
              <p className="text-sm text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <div className="relative">
              <Input
                {...register("password")}
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder={t('passwordPlaceholder')}
                disabled={isSubmitting || isPending}
                className={`pr-10 ${errors.password ? "border-red-500" : ""}`}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isSubmitting || isPending}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-sm text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          {alert && (
            <Alert 
              type={alert.type} 
              message={alert.message} 
              onClose={() => setAlert(null)} 
            />
          )}

          <Button 
            type="submit" 
            disabled={isSubmitting || isPending}
            className="w-full"
          >
            {(isSubmitting || isPending) ? 'Entrando...' : t('loginButton')}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          {t('noAccount')} <Link href="/auth/singup">{t('signupLink')}</Link>.
        </p>
      </div>
      <Footer />
    </div>
  );
};

export default SignIn;