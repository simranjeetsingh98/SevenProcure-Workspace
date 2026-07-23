'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Shield, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/auth.store';
import { apiClient } from '@/lib/api-client';

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  tenantSlug: z.string().min(1, 'Tenant is required'),
  mfaToken: z.string().length(6).optional().or(z.literal('')),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [requiresMfa, setRequiresMfa] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      const response = await apiClient.post('/auth/login', data);
      const { accessToken, refreshToken, user, tenant } = response.data.data;

      if (response.data.data.requiresMfa) {
        setRequiresMfa(true);
        return;
      }

      setAuth({ accessToken, refreshToken, user, tenant });
      toast.success(`Welcome back, ${user.firstName}!`);
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Login failed. Check your credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 backdrop-blur mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">ProcureIQ</h1>
          <p className="text-brand-300 text-sm mt-1">Enterprise Procurement Platform</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">Sign in to your account</h2>
            <p className="text-sm text-gray-500 mt-1">Enter your credentials to continue</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Tenant */}
            <div>
              <label className="form-label">Organization</label>
              <input
                {...register('tenantSlug')}
                type="text"
                placeholder="your-company"
                className="form-input"
                autoComplete="organization"
              />
              {errors.tenantSlug && <p className="form-error">{errors.tenantSlug.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="form-label">Email address</label>
              <input
                {...register('email')}
                type="email"
                placeholder="you@company.com"
                className="form-input"
                autoComplete="email"
              />
              {errors.email && <p className="form-error">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="form-label !mb-0">Password</label>
                <Link href="/forgot-password" className="text-xs text-brand-600 hover:text-brand-700 font-medium">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="form-input pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="form-error">{errors.password.message}</p>}
            </div>

            {/* MFA token (conditional) */}
            {requiresMfa && (
              <div className="animate-fade-in">
                <label className="form-label">6-digit Authenticator Code</label>
                <input
                  {...register('mfaToken')}
                  type="text"
                  maxLength={6}
                  placeholder="000000"
                  className="form-input tracking-widest text-center text-lg font-mono"
                  autoFocus
                />
                {errors.mfaToken && <p className="form-error">{errors.mfaToken.message}</p>}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full btn-primary justify-center py-2.5 text-base"
            >
              {isSubmitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
              ) : (
                <>{requiresMfa ? 'Verify' : 'Sign in'} <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-500">
              Supplier?{' '}
              <Link href="/supplier-portal/login" className="text-brand-600 hover:text-brand-700 font-medium">
                Access Supplier Portal →
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-brand-400 mt-6">
          © 2025 ProcureIQ. Enterprise Procurement Platform.
        </p>
      </div>
    </div>
  );
}
