import { initials } from '../../lib/format';

const COLORS = [
  'bg-blue-100 text-blue-700',
  'bg-orange-100 text-orange-700',
  'bg-purple-100 text-purple-700',
  'bg-emerald-100 text-emerald-700',
  'bg-pink-100 text-pink-700',
  'bg-sky-100 text-sky-700',
];

/** Stable color per name, so the same person always gets the same avatar. */
function colorFor(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return COLORS[hash % COLORS.length];
}

export function Avatar({
  name,
  size = 'md',
}: {
  name: string;
  size?: 'sm' | 'md';
}) {
  const sizeClass = size === 'sm' ? 'size-7 text-[10px]' : 'size-9 text-xs';
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${sizeClass} ${colorFor(name)}`}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}
