import { Bell, LogOut, Search, Settings } from 'lucide-react';
import { useAuth } from '../../features/auth/auth-context';

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function Header() {
  const { session, signOut } = useAuth();
  const hospitalName = session?.user.hospital.name ?? '';

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b border-line/60 bg-surface px-4 sm:px-6">
      {/* Static search, as in the design. */}
      <label className="relative hidden max-w-xs flex-1 sm:block">
        <span className="sr-only">Search</span>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          aria-hidden
        />
        <input
          type="search"
          placeholder="Search Keyword"
          className="w-full rounded-lg border border-line/80 bg-canvas py-2 pr-3 pl-9 text-sm outline-none focus:border-primary"
        />
      </label>

      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <button
          type="button"
          className="relative rounded-full p-2 text-muted hover:bg-canvas"
          aria-label="Notifications"
        >
          <Bell className="size-5" aria-hidden />
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-danger" />
        </button>
        <button
          type="button"
          className="rounded-full p-2 text-muted hover:bg-canvas"
          aria-label="Settings"
        >
          <Settings className="size-5" aria-hidden />
        </button>

        <div className="flex items-center gap-3 border-l border-line/60 pl-4">
          <span
            className="flex size-9 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white"
            aria-hidden
          >
            {initials(hospitalName)}
          </span>
          <div className="hidden leading-tight md:block">
            <p className="text-sm font-semibold text-ink">Admin</p>
            <p className="text-xs text-muted">{hospitalName}</p>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="rounded-full p-2 text-muted hover:bg-canvas hover:text-danger"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    </header>
  );
}
