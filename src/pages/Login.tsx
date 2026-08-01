import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, ArrowLeft, ShieldAlert } from 'lucide-react';
import { api } from '../app/services/api';

const loginSchema = z.object({
  username: z.string().min(1, 'O usuário é obrigatório.'),
  password: z.string().min(1, 'A senha é obrigatória.'),
});

type LoginInput = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    setError(null);

    try {
      // 1. Attempt API call
      const response = await api.post<{ token: string; ongId: string; name: string }>('/auth/login', {
        username: data.username,
        password: data.password,
      });

      const { token, ongId, name } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('ongId', ongId);
      localStorage.setItem('ongName', name);

      navigate('/admin');
    } catch (err: any) {
      console.error('API connection or authentication failed:', err);
      const apiErrorMessage = err.response?.data?.message || 'Usuário ou senha incorretos, ou o servidor está indisponível.';
      setError(apiErrorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070a13] text-gray-100 flex flex-col justify-center items-center px-4 py-12 sm:py-6 relative">
      
      {/* Back home arrow */}
      <Link 
        to="/" 
        className="absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors z-10"
      >
        <ArrowLeft size={16} /> Voltar ao mapa
      </Link>

      <div className="w-full max-w-md p-6 sm:p-8 glass-card border-sky-400/20 shadow-xl bg-black/60 relative">
        <h2 className="text-2xl font-bold text-center text-white mb-2">Acesso Administrativo</h2>
        <p className="text-sm text-gray-400 text-center mb-6">
          Insira suas credenciais cadastradas para gerenciar as necessidades de sua ONG.
        </p>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/25 text-red-400 rounded-lg text-xs flex items-start gap-2.5">
            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs uppercase font-bold tracking-wider text-sky-400">
              Usuário da ONG
            </label>
            <input 
              type="text" 
              placeholder="Ex: patas"
              {...register('username')}
              className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-4 py-3 text-sm focus:border-sky-400 focus:ring-2 focus:ring-sky-400/10 placeholder-gray-600"
            />
            {errors.username && (
              <span className="text-xs text-red-400 mt-1">{errors.username.message}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs uppercase font-bold tracking-wider text-sky-400">
              Senha de Acesso
            </label>
            <input 
              type="password" 
              placeholder="••••••••"
              {...register('password')}
              className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-4 py-3 text-sm focus:border-sky-400 focus:ring-2 focus:ring-sky-400/10 placeholder-gray-600"
            />
            {errors.password && (
              <span className="text-xs text-red-400 mt-1">{errors.password.message}</span>
            )}
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-blue-600/25 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Verificando...
              </>
            ) : (
              'Acessar Painel'
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-sky-400/10 text-center text-xs text-gray-400 space-y-2">
          <p>
            Não possui conta?{' '}
            <Link to="/register" className="text-sky-400 font-semibold hover:underline">
              Cadastre sua ONG
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
