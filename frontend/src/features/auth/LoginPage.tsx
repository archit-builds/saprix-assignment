import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../../components/Logo';
import { useAuth } from './auth-context';

export function LoginPage() {
  const { session, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const redirectTo =
    (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const mutation = useMutation({
    mutationFn: () => signIn(email.trim(), password),
    onSuccess: () => navigate(redirectTo, { replace: true }),
  });

  if (session) return <Navigate to={redirectTo} replace />;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    mutation.mutate();
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl bg-surface p-8 shadow-sm ring-1 ring-line/60">
        <Logo />
        <h1 className="mt-6 text-2xl font-bold text-ink">Sign in</h1>
        <p className="mt-1 text-sm text-muted">
          Log in with your hospital admin account.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <label className="block">
            <span className="text-xs font-medium tracking-wide text-muted uppercase">
              Email
            </span>
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium tracking-wide text-muted uppercase">
              Password
            </span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>

          {mutation.isError && (
            <p
              role="alert"
              className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger"
            >
              {mutation.error.message}
            </p>
          )}

          <button
            type="submit"
            disabled={mutation.isPending || !email || !password}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending && (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            )}
            Sign in
          </button>
        </form>

        <p className="mt-6 text-xs text-muted">
          Demo accounts: <code>admin@citycare.test</code> or{' '}
          <code>admin@sunrise.test</code>, password <code>Admin@123</code>
        </p>
      </div>
    </main>
  );
}
