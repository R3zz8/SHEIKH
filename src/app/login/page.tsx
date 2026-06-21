'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Mail } from 'lucide-react';
import Link from 'next/link';
import AuthCard from '@/components/auth/AuthCard';
import InputField from '@/components/auth/InputField';
import PasswordField from '@/components/auth/PasswordField';
import SocialAuthButtons from '@/components/auth/SocialAuthButtons';
import AnimatedBackground from '@/components/auth/AnimatedBackground';
import BackToHome from '@/components/auth/BackToHome';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const queryClient = useQueryClient();

  const isEmailValid = useMemo(() => (email ? validateEmail(email) : true), [email]);
  const isPasswordValid = useMemo(() => (password ? password.length >= 1 : true), [password]);
  const isFormValid = isEmailValid && isPasswordValid && email.length > 0 && password.length > 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email, password, remember }),
        });
        const data = await res.json().catch(() => ({}));

        if (res.ok && data?.success) {
          queryClient.setQueryData(['user'], data.user ?? null);
          toast.success('Welcome back!');
          router.push('/');
          return;
        }

        if (res.status === 429) {
          setMessage(data?.message || 'Too many login attempts. Please try again later.');
          return;
        }
        if (res.status === 401) {
          setMessage(data?.message || 'Invalid credentials.');
          return;
        }
        
        if (res.status === 403) {
          if (data?.requiresEmailVerification) {
            setMessage(data?.message || 'Please verify your email before logging in');
            if (data?.email) {
              localStorage.setItem('pendingVerificationEmail', data.email);
            }
          } else {
            setMessage(data?.message || 'Account is disabled');
          }
          return;
        }

        setMessage(data?.message || 'Login failed');
      } catch (err: any) {
        setMessage(err?.message || 'Login failed');
      }
    });
  }

  return (
    <AnimatedBackground>
      <BackToHome />
      <AuthCard
        title="Welcome Back"
        subtitle="Secure Access to Your Digital Vault"
        footer={(
          <div className="space-y-4">
            <div className="flex flex-col gap-3 text-center text-sm">
              <div className="text-white/40">
                Don't have an account?{' '}
                <Link href="/register" className="font-semibold text-[#ff060a] transition-colors hover:text-[#ff060a]/80">
                  Register here
                </Link>
              </div>
              <Link href="/forgot-password" title="Forgot Password" className="text-white/40 transition-colors hover:text-white">
                Forgot password?
              </Link>
            </div>
            
            <div className="text-center text-[11px] leading-relaxed text-white/20">
              By signing in, you agree to our{' '}
              <Link href="/terms" className="text-white/40 hover:text-white">Terms of Service</Link>
              {' '}and{' '}
              <Link href="/privacy" className="text-white/40 hover:text-white">Privacy Policy</Link>
            </div>
          </div>
        )}
      >
        <form onSubmit={handleSubmit} className="space-y-4" aria-label="Login form">
          <InputField
            label="Email Address"
            type="email"
            placeholder="name@company.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            icon={<Mail className="size-4" aria-hidden />}
            error={email && !isEmailValid ? 'Please enter a valid email address' : undefined}
            required
          />

          <PasswordField
            label="Password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            error={password === '' ? undefined : !isPasswordValid ? 'Password is required' : undefined}
            required
          />

          <div className="flex items-center px-1">
            <label className="flex cursor-pointer items-center gap-3 group">
              <div className="relative flex items-center justify-center">
                <input
                  type="checkbox"
                  className="peer size-5 cursor-pointer appearance-none rounded-lg border border-white/10 bg-white/[0.03] transition-all checked:border-[#ff060a] checked:bg-[#ff060a]"
                  checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                />
                <svg
                  className="pointer-events-none absolute size-3 text-white opacity-0 transition-opacity peer-checked:opacity-100"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="4"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-sm text-white/40 transition-colors group-hover:text-white/60">Remember this device</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={!isFormValid || isPending}
            className="group relative flex h-14 w-full items-center justify-center overflow-hidden rounded-2xl bg-[#ff060a] text-sm font-bold uppercase tracking-widest text-white transition-all hover:bg-[#ff060a]/90 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-busy={isPending}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />
            <span className="relative flex items-center gap-2">
              {isPending ? 'Authenticating...' : 'Secure Access'}
              {!isPending && <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />}
            </span>
          </button>

          {message && (
            <p className="text-center text-xs font-medium text-red-500 animate-fade-in" role="alert">{message}</p>
          )}

          <div className="relative flex items-center gap-4 py-2">
            <div className="h-[1px] flex-1 bg-white/5" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/20">Institutional Access</span>
            <div className="h-[1px] flex-1 bg-white/5" />
          </div>

          <SocialAuthButtons showGoogle={true} showGithub={false} />
        </form>
      </AuthCard>
    </AnimatedBackground>
  );
}
