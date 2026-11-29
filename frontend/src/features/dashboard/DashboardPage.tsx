import { useAuth } from '../auth/auth-context';

/** Dashboard widgets are added in the next phase. */
export function DashboardPage() {
  const { session } = useAuth();

  return (
    <section>
      <h1 className="text-xl font-bold text-ink">Welcome, Admin</h1>
      <p className="text-sm text-muted">{session?.user.hospital.name}</p>
    </section>
  );
}
