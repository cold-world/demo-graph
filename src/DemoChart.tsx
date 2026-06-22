import { useState } from 'react';

export type TimeSeriesPoint = { date: string; value: number };

type Props = {
  area: TimeSeriesPoint[];
  spline: TimeSeriesPoint[];
  line: TimeSeriesPoint[];
  bar: TimeSeriesPoint[];
};

type Point = TimeSeriesPoint & { x: number; y: number };

const W = 592;
const H = 294;
const pad = { top: 42, right: 56, bottom: 4, left: 58 };
const innerW = W - pad.left - pad.right;
const baseline = H - 1;

function scale(points: TimeSeriesPoint[], yTop: number, yBottom: number, invert = true): Point[] {
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  return points.map((p, i) => {
    const x = pad.left + (innerW * i) / Math.max(points.length - 1, 1);
    const t = (p.value - min) / span;
    const y = invert ? yTop + (1 - t) * (yBottom - yTop) : yTop + t * (yBottom - yTop);
    return { ...p, x, y };
  });
}

function linePath(points: Point[]) {
  return points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ');
}

function splinePath(points: Point[]) {
  if (points.length < 2) return '';

  return points
    .map((p, i) => {
      if (i === 0) return `M${p.x},${p.y}`;
      const prev = points[i - 1];
      const before = points[i - 2] ?? prev;
      const next = points[i + 1] ?? p;
      const cp1x = prev.x + (p.x - before.x) / 6;
      const cp1y = prev.y + (p.y - before.y) / 6;
      const cp2x = p.x - (next.x - prev.x) / 6;
      const cp2y = p.y - (next.y - prev.y) / 6;
      return `C${cp1x},${cp1y} ${cp2x},${cp2y} ${p.x},${p.y}`;
    })
    .join(' ');
}

function fmt(value: number) {
  return value.toFixed(2).replace(/\.00$/, '');
}

export function DemoChart({ area, spline, line, bar }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const areaPoints = scale(area, 44, baseline);
  const splinePoints = scale(spline, 56, 274);
  const linePoints = scale(line, 74, baseline);
  const visibleLinePoints = linePoints.map((p, i) => (i === 1 ? { ...p, y: splinePoints[i].y } : p));
  const barPoints = scale(bar, baseline - 1, baseline - 1, false);
  const activeIndex = active ?? 2;
  const activeX = visibleLinePoints[activeIndex]?.x ?? 0;
  const tooltipX = activeIndex <= 1 ? 90 : activeIndex <= 3 ? 0 : 170;
  const tooltipY = activeIndex === 2 ? 0 : activeIndex === 0 ? 30 : 64;

  return (
    <section className="chart-shell" aria-label="Four time-series chart">
      <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img">
        <rect x="0.5" y="0.5" width={W - 1} height={H - 1} className="plot" />

        <path
          className="area-fill"
          d={`${splinePath(areaPoints)} L${areaPoints.at(-1)?.x},${H} L${areaPoints[0]?.x},${H} Z`}
        />
        <path className="line-purple" d={linePath(visibleLinePoints)} />
        <path className={active === null ? 'spline-green idle' : 'spline-green'} d={splinePath(splinePoints)} />

        {barPoints.map((p) => (
          <line key={p.date} className="bar-blue" x1={p.x - 14} x2={p.x + 14} y1={baseline + 2} y2={baseline + 2} />
        ))}

        {linePoints.map((p, i) => (
          <rect key={p.date} className="marker-purple" x={visibleLinePoints[i].x - 6} y={visibleLinePoints[i].y - 6} width="12" height="12" />
        ))}

        {active !== null && (
          <>
            <circle className="halo yellow" cx={areaPoints[active].x} cy={areaPoints[active].y} r="19" />
            <circle className="halo green" cx={splinePoints[active].x} cy={splinePoints[active].y} r="19" />
            <circle className="halo purple" cx={visibleLinePoints[active].x} cy={visibleLinePoints[active].y} r="19" />
            <circle className="dot" cx={areaPoints[active].x} cy={areaPoints[active].y} r="3" />
            <circle className="dot" cx={splinePoints[active].x} cy={splinePoints[active].y} r="3" />
            <rect className="dot-square" x={visibleLinePoints[active].x - 3} y={visibleLinePoints[active].y - 3} width="6" height="6" />
          </>
        )}

        <rect
          className="hitbox"
          x="0"
          y="0"
          width={W}
          height={H}
          onMouseLeave={() => setActive(null)}
          onMouseMove={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            const x = ((event.clientX - box.left) / box.width) * W;
            const index = linePoints.reduce(
              (best, p, i) => (Math.abs(p.x - x) < Math.abs(visibleLinePoints[best].x - x) ? i : best),
              0,
            );
            setActive(index);
          }}
        />
      </svg>

      {active !== null && (
        <div className="tooltip" style={{ left: tooltipX, top: tooltipY }}>
          <div>{area[active].date}</div>
          <div><i className="swatch cost" />Cost: <b>{fmt(area[active].value)}</b></div>
          <div><i className="swatch cpa" />CPA: <b>{fmt(bar[active].value)}</b></div>
          <div><i className="swatch roi" />ROI confirmed: <b>{fmt(spline[active].value)}</b></div>
          <div><i className="swatch conv" />Conversions: <b>{fmt(line[active].value)}</b></div>
        </div>
      )}
    </section>
  );
}
