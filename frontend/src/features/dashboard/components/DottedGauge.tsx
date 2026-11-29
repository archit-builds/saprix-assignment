import type { ReactNode } from 'react';

/**
 * Concentric dotted arcs on a 270° gauge open at the bottom, as in the
 * "Patient Visits" design. Each ring's arc length is its percent (0–100).
 */

export interface GaugeRing {
  label: string;
  percent: number;
  color: string;
}

const SIZE = 200;
const CENTER = SIZE / 2;
const START_ANGLE = 225; // bottom-left, degrees (math orientation)
const SWEEP = 270; // clockwise to bottom-right
const STROKE = 10;
const RING_GAP = 18;
const OUTER_RADIUS = 82;
const DASH = '5 3.5';

/** Point on the circle for a math angle (0° = right, counter-clockwise), in SVG coordinates. */
function pointAt(radius: number, angleDeg: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [CENTER + radius * Math.cos(rad), CENTER - radius * Math.sin(rad)];
}

/** Clockwise arc from the gauge start covering `fraction` of the sweep. */
function arcPath(radius: number, fraction: number): string {
  const sweep = SWEEP * Math.min(Math.max(fraction, 0), 1);
  const [x1, y1] = pointAt(radius, START_ANGLE);
  const [x2, y2] = pointAt(radius, START_ANGLE - sweep);
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
}

export function DottedGauge({
  rings,
  children,
}: {
  rings: GaugeRing[];
  /** Content shown in the middle of the gauge. */
  children?: ReactNode;
}) {
  const description = rings
    .map((ring) => `${ring.label} ${ring.percent}%`)
    .join(', ');

  return (
    <div className="relative mx-auto aspect-[200/172] w-full max-w-56">
      <svg
        viewBox={`0 0 ${SIZE} 172`}
        className="size-full"
        role="img"
        aria-label={description}
      >
        {rings.map((ring, i) => {
          const radius = OUTER_RADIUS - i * RING_GAP;
          return (
            <g key={ring.label}>
              {/* Faint full-length track so the gauge shape is always visible. */}
              <path
                d={arcPath(radius, 1)}
                fill="none"
                stroke={ring.color}
                strokeOpacity={0.15}
                strokeWidth={STROKE}
                strokeDasharray={DASH}
              />
              {ring.percent > 0 && (
                <path
                  d={arcPath(radius, ring.percent / 100)}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={STROKE}
                  strokeDasharray={DASH}
                />
              )}
            </g>
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-2">
        {children}
      </div>
    </div>
  );
}
