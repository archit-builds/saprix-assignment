import type { ReactNode } from 'react';

interface WidgetCardProps {
  title: string;
  /** Right side of the header, e.g. a filter or "View All". */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function WidgetCard({
  title,
  action,
  className = '',
  children,
}: WidgetCardProps) {
  return (
    <section
      className={`flex flex-col rounded-xl bg-surface p-4 shadow-sm ring-1 ring-line/50 ${className}`}
      aria-label={title}
    >
      <header className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        {action}
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </section>
  );
}

/** The design's "View All" pill. Other pages are out of scope, so it is not a link. */
export function ViewAllButton() {
  return (
    <span className="rounded-md border border-line/70 px-2.5 py-1 text-xs font-medium text-ink">
      View All
    </span>
  );
}
