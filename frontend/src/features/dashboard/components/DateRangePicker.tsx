import { CalendarDays } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { formatDate } from '../../../lib/format';
import { PRESETS, todayUtc, validateRange } from '../date-range';
import type { DateRange } from '../types';

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange>(value);
  const containerRef = useRef<HTMLDivElement>(null);
  const error = validateRange(draft);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const toggle = () => {
    setDraft(value);
    setOpen((isOpen) => !isOpen);
  };

  const apply = (range: DateRange) => {
    onChange(range);
    setOpen(false);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!error) apply(draft);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="inline-flex items-center gap-2 rounded-lg border border-line/80 bg-surface px-3 py-2 text-sm font-medium text-ink shadow-sm hover:bg-canvas"
      >
        <CalendarDays className="size-4 text-muted" aria-hidden />
        {formatDate(value.from)} - {formatDate(value.to)}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose date range"
          className="absolute right-0 z-20 mt-2 w-72 rounded-xl bg-surface p-4 shadow-lg ring-1 ring-line/60"
        >
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => apply(preset.range())}
                className="rounded-md border border-line/70 px-2 py-1.5 text-xs font-medium text-ink hover:border-primary hover:text-primary"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs text-muted">
                From
                <input
                  type="date"
                  value={draft.from}
                  max={todayUtc()}
                  onChange={(e) => setDraft({ ...draft, from: e.target.value })}
                  className="mt-1 w-full rounded-md border border-line px-2 py-1.5 text-sm text-ink"
                />
              </label>
              <label className="text-xs text-muted">
                To
                <input
                  type="date"
                  value={draft.to}
                  max={todayUtc()}
                  onChange={(e) => setDraft({ ...draft, to: e.target.value })}
                  className="mt-1 w-full rounded-md border border-line px-2 py-1.5 text-sm text-ink"
                />
              </label>
            </div>

            {error && (
              <p role="alert" className="text-xs text-danger">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-1.5 text-xs font-medium text-muted hover:bg-canvas"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={Boolean(error)}
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary/90 disabled:opacity-50"
              >
                Apply
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
