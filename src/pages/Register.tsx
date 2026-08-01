import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, ArrowLeft, ShieldAlert, Heart } from 'lucide-react';
import { api } from '../app/services/api';

const signupSchema = z.object({
  username: z
    .string()
    .min(3, 'O usuário deve conter pelo menos 3 caracteres.')
    .regex(/^[a-zA-Z0-9_]+$/, 'O usuário deve conter apenas letras, números ou sublinhados.'),
  email: z
    .string()
    .min(1, 'O e-mail é obrigatório.')
    .email('Insira um e-mail em formato válido.'),
  cnpj: z
    .string()
    .min(1, 'O CNPJ é obrigatório.')
    .regex(/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/, 'CNPJ inválido. Digite no formato 00.000.000/0000-00.'),
  password: z
    .string()
    .min(6, 'A senha deve conter pelo menos 6 caracteres.'),
});

type SignupInput = z.infer<typeof signupSchema>;

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      username: '',
      email: '',
      cnpj: '',
      password: '',
    },
  });

  // Reactive dynamic CNPJ mask
  const formatCnpj = (value: string) => {
    const clean = value.replace(/\D/g, '').slice(0, 14);
    if (clean.length <= 2) return clean;
    if (clean.length <= 5) return `${clean.slice(0, 2)}.${clean.slice(2)}`;
    if (clean.length <= 8) return `${clean.slice(0, 2)}.${clean.slice(2, 5)}.${clean.slice(5)}`;
    if (clean.length <= 12) return `${clean.slice(0, 2)}.${clean.slice(2, 5)}.${clean.slice(5, 8)}/${clean.slice(8)}`;
    return `${clean.slice(0, 2)}.${clean.slice(2, 5)}.${clean.slice(5, 8)}/${clean.slice(8, 12)}-${clean.slice(12, 14)}`;
  };

  const onSubmit = async (data: SignupInput) => {
    setLoading(true);
    setError(null);

    const payload = {
      username: data.username.trim().toLowerCase(),
      email: data.email.trim(),
      cnpj: data.cnpj.trim(),
      password: data.password,
    };

    try {
      // 1. Attempt backend POST call
      const response = await api.post<{ token: string; ongId: string; name: string }>('/auth/register', payload);

      const { token, ongId, name } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('ongId', ongId);
      localStorage.setItem('ongName', name);

      navigate('/admin');
    } catch (err: any) {
      console.error('API registration failed:', err);
      const apiErrorMessage = err.response?.data?.message || 'Não foi possível realizar o cadastro. Verifique os dados ou se o servidor está online.';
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
        <div className="flex justify-center mb-3">
          <Heart className="text-rose-500 fill-rose-500 animate-pulse" size={32} />
        </div>
        <h2 className="text-2xl font-bold text-center text-white mb-2">Cadastrar Sua ONG</h2>
        <p className="text-sm text-gray-400 text-center mb-6">
          Divulgue seu trabalho e crie uma ponte sólida com os doadores de Bragança.
        </p>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/25 text-red-400 rounded-lg text-xs flex items-start gap-2.5">
            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Username */}
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase font-bold tracking-wider text-sky-400">
              Nome de Usuário (Acesso)
            </label>
            <input 
              type="text" 
              placeholder="Ex: socorros"
              {...register('username')}
              className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-4 py-2.5 text-sm focus:border-sky-400 focus:ring-2 focus:ring-sky-400/10 placeholder-gray-600"
            />
            {errors.username && (
              <span className="text-xs text-red-400 mt-0.5">{errors.username.message}</span>
            )}
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase font-bold tracking-wider text-sky-400">
              E-mail Institucional de Contato
            </label>
            <input 
              type="text" 
              placeholder="Ex: contato@ong.org"
              {...register('email')}
              className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-4 py-2.5 text-sm focus:border-sky-400 focus:ring-2 focus:ring-sky-400/10 placeholder-gray-600"
            />
            {errors.email && (
              <span className="text-xs text-red-400 mt-0.5">{errors.email.message}</span>
            )}
          </div>

          {/* CNPJ with mask control */}
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase font-bold tracking-wider text-sky-400">
              CNPJ
            </label>
            <Controller
              name="cnpj"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  type="text"
                  placeholder="00.000.000/0000-00"
                  onChange={(e) => {
                    const maskedValue = formatCnpj(e.target.value);
                    field.onChange(maskedValue);
                  }}
                  className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-4 py-2.5 text-sm focus:border-sky-400 focus:ring-2 focus:ring-sky-400/10 placeholder-gray-600"
                />
              )}
            />
            {errors.cnpj && (
              <span className="text-xs text-red-400 mt-0.5">{errors.cnpj.message}</span>
            )}
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase font-bold tracking-wider text-sky-400">
              Senha de Acesso
            </label>
            <input 
              type="password" 
              placeholder="Mínimo 6 caracteres"
              {...register('password')}
              className="w-full bg-[#0e1626] border border-sky-400/15 rounded-lg px-4 py-2.5 text-sm focus:border-sky-400 focus:ring-2 focus:ring-sky-400/10 placeholder-gray-600"
            />
            {errors.password && (
              <span className="text-xs text-red-400 mt-0.5">{errors.password.message}</span>
            )}
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-blue-600/25 mt-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Registrando ONG...
              </>
            ) : (
              'Registrar e Acessar'
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-sky-400/10 text-center text-xs text-gray-400">
          <p>
            Já possui conta?{' '}
            <Link to="/login" className="text-sky-400 font-semibold hover:underline">
              Fazer Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
