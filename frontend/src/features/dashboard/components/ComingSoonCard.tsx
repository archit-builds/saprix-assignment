import { Clock } from 'lucide-react';
import { WidgetCard } from '../../../components/ui/WidgetCard';

/**
 * Placeholder for widgets that are in the design but outside the assignment's
 * scope, so the page keeps the design's layout.
 */
export function ComingSoonCard({
  title,
  className,
}: {
  title: string;
  className?: string;
}) {
  return (
    <WidgetCard title={title} className={className}>
      <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line py-10 text-center">
        <Clock className="size-6 text-muted" aria-hidden />
        <p className="text-sm font-medium text-ink">Coming soon</p>
      </div>
    </WidgetCard>
  );
}
