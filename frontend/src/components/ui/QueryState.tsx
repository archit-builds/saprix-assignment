import type { UseQueryResult } from '@tanstack/react-query';
import { AlertCircle, Inbox, RotateCw } from 'lucide-react';
import type { ReactNode } from 'react';

interface QueryStateProps<T> {
  query: UseQueryResult<T>;
  /** Shown while the first load is in progress. */
  loading: ReactNode;
  /** Returns true when the loaded data has nothing to show. */
  isEmpty?: (data: T) => boolean;
  emptyMessage?: string;
  children: (data: T) => ReactNode;
}

/** Renders the loading, error, empty or success state of a widget's query. */
export function QueryState<T>({
  query,
  loading,
  isEmpty,
  emptyMessage = 'No data for the selected period.',
  children,
}: QueryStateProps<T>) {
  if (query.isPending) {
    return (
      <div role="status" aria-label="Loading">
        {loading}
      </div>
    );
  }

  if (query.isError) {
    return (
      <div
        role="alert"
        className="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center"
      >
        <AlertCircle className="size-6 text-danger" aria-hidden />
        <p className="text-sm text-ink">Couldn’t load this widget.</p>
        <p className="max-w-xs text-xs text-muted">{query.error.message}</p>
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-canvas"
        >
          <RotateCw className="size-3.5" aria-hidden />
          Try again
        </button>
      </div>
    );
  }

  if (isEmpty?.(query.data)) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center">
        <Inbox className="size-6 text-muted" aria-hidden />
        <p className="text-sm text-muted">{emptyMessage}</p>
      </div>
    );
  }

  return <>{children(query.data)}</>;
}
