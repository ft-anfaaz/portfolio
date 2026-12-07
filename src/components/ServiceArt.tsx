import type { CSSProperties, ReactElement } from "react";

// Small line drawings, one per service, that play when its card is hovered.
// The animation lives in index.css (.sa-*). Decorative only.

const vars = (values: Record<string, number>) => values as CSSProperties;

// Software Development: lines of code that type themselves out.
function CodeArt() {
  const lines = [
    { x: 2, y: 6, w: 54 },
    { x: 14, y: 18, w: 72 },
    { x: 14, y: 30, w: 44 },
    { x: 2, y: 42, w: 30 },
  ];
  return (
    <>
      {lines.map((line, i) => (
        <rect key={i} className="sa-line sa-type" x={line.x} y={line.y} width={line.w} height="6" rx="3" style={vars({ "--i": i })} />
      ))}
      <rect className="sa-caret" x="37" y="41" width="2.5" height="8" rx="1" />
    </>
  );
}

// AI & Machine Learning: a small network whose layers light up one after the other.
function NetworkArt() {
  const xs = [14, 56, 98];
  const layers = [
    [12, 28, 44],
    [6, 20, 36, 50],
    [18, 38],
  ];
  return (
    <>
      {layers.slice(0, -1).flatMap((ys, l) =>
        ys.flatMap((from) =>
          layers[l + 1].map((to) => (
            <line key={`${l}-${from}-${to}`} className="sa-edge" x1={xs[l]} y1={from} x2={xs[l + 1]} y2={to} style={vars({ "--l": l })} />
          )),
        ),
      )}
      {layers.map((ys, l) =>
        ys.map((y) => <circle key={`${l}-${y}`} className="sa-node" cx={xs[l]} cy={y} r="3.6" style={vars({ "--l": l })} />),
      )}
    </>
  );
}

// Data & Database Solutions: bars that grow from a baseline.
function BarsArt() {
  const heights = [22, 34, 26, 46, 38];
  return (
    <>
      <path className="sa-stroke" d="M2 52H110" />
      {heights.map((h, i) => (
        <rect key={i} className="sa-bar" x={8 + i * 20} y={52 - h} width="12" height={h} rx="2" style={vars({ "--i": i })} />
      ))}
    </>
  );
}

// Enterprise Document Systems: markup turning into a laid-out page.
function DocumentArt() {
  return (
    <>
      <path className="sa-stroke" d="M18 16 6 28l12 12M42 16l12 12-12 12M33 12l-8 32" />
      <path className="sa-stroke sa-arrow" pathLength={1} d="M60 28h12M67 22l6 6-6 6" />
      <rect className="sa-stroke" x="80" y="4" width="28" height="48" rx="3" />
      {[16, 25, 34, 43].map((y, i) => (
        <rect key={y} className="sa-line sa-type" x="86" y={y} width={i === 3 ? 8 : 16} height="3" rx="1.5" style={vars({ "--i": i })} />
      ))}
    </>
  );
}

const ARTS: (() => ReactElement)[] = [CodeArt, NetworkArt, BarsArt, DocumentArt];

export default function ServiceArt({ index }: { index: number }) {
  const Art = ARTS[index % ARTS.length];
  return (
    <svg aria-hidden viewBox="0 0 112 56" className="service-art">
      <Art />
    </svg>
  );
}
