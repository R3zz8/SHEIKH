'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Mail, User } from 'lucide-react';
import Link from 'next/link';
import AuthCard from '@/components/auth/AuthCard';
import InputField from '@/components/auth/InputField';
import PasswordField from '@/components/auth/PasswordField';
import PasswordStrength from '@/components/auth/PasswordStrength';
import SocialAuthButtons from '@/components/auth/SocialAuthButtons';
import AnimatedBackground from '@/components/auth/AnimatedBackground';
import BackToHome from '@/components/auth/BackToHome';
import { toast } from 'sonner';

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getChecks(password: string) {
  return {
    length: password.length >= 12,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [inviteCode, setInviteCode] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const ref = searchParams.get('ref');
    setInviteCode(ref || '');
  }, [searchParams]);

  const emailValid = useMemo(() => (email ? validateEmail(email) : true), [email]);
  const checks = useMemo(() => getChecks(password), [password]);
  const passwordsMatch = useMemo(() => (confirmPassword ? password === confirmPassword : true), [password, confirmPassword]);

  const formValid =
    fullName.trim().length > 0 &&
    validateEmail(email) &&
    checks.length && checks.upper && checks.lower && checks.number && checks.special &&
    password === confirmPassword;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      try {
        const [firstName, ...rest] = fullName.trim().split(' ');
        const lastName = rest.join(' ') || 'User';
        const safeFirstName = firstName || 'User';
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ 
            email, 
            password, 
            firstName: safeFirstName, 
            lastName,
            username: `${safeFirstName.toLowerCase()}${Date.now()}`,
            inviteCode,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.success) {
          toast.success('Account created successfully!');
          router.push('/dashboard');
          return;
        }
        if (res.status === 409) {
          setMessage(data?.message || 'Email already in use');
          return;
        }
        setMessage(data?.message || 'Registration failed');
      } catch (err: any) {
        setMessage(err?.message || 'Registration failed');
      }
    });
  }

  return (
    <AnimatedBackground>
      <BackToHome />
      <AuthCard
        title="Create Your Crypto Vault"
        subtitle="Secure your future with institutional-grade protection."
        footer={(
          <div className="space-y-4">
            <div className="text-center text-sm">
              <span className="text-white/40">Already have an account? </span>
              <Link href="/login" className="font-semibold text-[#ff060a] transition-colors hover:text-[#ff060a]/80">
                Login here
              </Link>
            </div>
            
            <div className="text-center text-[11px] leading-relaxed text-white/20">
              By creating an account, you agree to our{' '}
              <Link href="/terms" className="text-white/40 hover:text-white">Terms of Service</Link>
              {' '}and{' '}
              <Link href="/privacy" className="text-white/40 hover:text-white">Privacy Policy</Link>
            </div>
          </div>
        )}
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4" aria-label="Register form">
          <InputField
            label="Full Name"
            type="text"
            placeholder="Institutional Holder Name"
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            icon={<User className="size-4" aria-hidden />}
            required
          />

          <InputField
            label="Email Address"
            type="email"
            placeholder="name@company.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            icon={<Mail className="size-4" aria-hidden />}
            error={email && !emailValid ? 'Please enter a valid email address' : undefined}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <PasswordField
              label="Password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            <PasswordField
              label="Confirm Password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              error={confirmPassword && !passwordsMatch ? 'Passwords do not match' : undefined}
              required
            />
          </div>

          {inviteCode && (
            <InputField
              label="Invite Code"
              type="text"
              value={inviteCode}
              readOnly
            />
          )}

          <PasswordStrength password={password} />

          <button
            type="submit"
            disabled={!formValid || isPending}
            className="group relative flex h-14 w-full items-center justify-center overflow-hidden rounded-2xl bg-[#ff060a] text-sm font-bold uppercase tracking-widest text-white transition-all hover:bg-[#ff060a]/90 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-busy={isPending}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />
            <span className="relative flex items-center gap-2">
              {isPending ? 'Initializing Vault...' : 'Create Vault'}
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
