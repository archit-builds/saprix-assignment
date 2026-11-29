import { Plus } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <span className="flex size-7 items-center justify-center rounded-md bg-navy text-white">
        <Plus className="size-5" strokeWidth={3} aria-hidden />
      </span>
      <div className="leading-none">
        <p className="text-lg font-bold tracking-tight text-navy">HMS 360</p>
        <p className="text-[9px] font-medium tracking-[0.2em] text-muted uppercase">
          Hospital management
        </p>
      </div>
    </div>
  );
}
