import { Bell, Command, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../../features/auth/auth-context';
import { initials } from '../../lib/format';

export function Header() {
  const { session, signOut } = useAuth();
  const hospitalName = session?.user.hospital.name ?? '';

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b border-line/60 bg-surface px-4 sm:px-6">
      {/* Static search, as in the design. */}
      <label className="relative hidden max-w-xs flex-1 sm:block">
        <span className="sr-only">Search</span>
        <input
          type="search"
          placeholder="Search Keyword"
          className="w-full rounded-lg border border-line/80 bg-surface py-2 pr-10 pl-3 text-sm outline-none placeholder:text-muted focus:border-base-primary"
        />
        {/* Keyboard-shortcut badge from the design: 22×22, 4px padding, 3px radius. */}
        <span
          className="pointer-events-none absolute top-1/2 right-2 flex size-[22px] -translate-y-1/2 items-center justify-center rounded-[3px] bg-base-primary p-1 text-white"
          aria-hidden
        >
          <Command className="size-full" strokeWidth={2.25} />
        </span>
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
