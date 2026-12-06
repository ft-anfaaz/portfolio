import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import type { ProjectArtKind } from "../types/portfolio";

// Longest sequence, so a replay never cuts off a running one.
const DURATION_MS = 3300;

function delay(seconds: number) {
  return { "--d": `${seconds}s` } as React.CSSProperties;
}

const WIRES = [
  "M178 62C250 62 252 140 316 140",
  "M178 140H316",
  "M178 218C250 218 252 140 316 140",
];
const WAVE = [8, 20, 34, 16, 42, 28, 12, 36, 22, 10, 30, 18];

function Fusion() {
  return (
    <>
      <g className="art-label">
        <text x="12" y="67">Text</text>
        <text x="12" y="145">Audio</text>
        <text x="12" y="223">Visual</text>
      </g>
      <path className="art-glyph art-fade" style={delay(0)} d="M78 50h82M78 62h96M78 74h62" />
      {WAVE.map((height, i) => (
        <path
          key={i}
          className="art-glyph art-bar"
          style={delay(0.12 + i * 0.04)}
          d={`M${82 + i * 8} ${140 - height / 2}v${height}`}
        />
      ))}
      <g className="art-glyph art-fade" style={delay(0.24)}>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={78 + i * 34} y="206" width="26" height="24" rx="4" />
        ))}
      </g>
      {WIRES.map((wire, i) => (
        <path key={wire} className="art-wire art-draw" style={delay(0.6 + i * 0.1)} pathLength={1} d={wire} />
      ))}
      {WIRES.map((wire, i) => (
        <path key={wire} className="art-pulse" style={delay(1.4 + i * 0.1)} pathLength={1} d={wire} />
      ))}
      <circle className="art-ring art-pop" style={delay(1.2)} cx="348" cy="140" r="30" />
      <circle className="art-dot art-pop" style={delay(2.1)} cx="348" cy="140" r="11" />
      <text className="art-label art-fade" style={delay(2.1)} x="348" y="198" textAnchor="middle">
        Fusion
      </text>
    </>
  );
}

const HISTORY =
  "M16 196L40 178L62 190L86 150L108 166L132 128L154 142L178 104L200 126L224 98L248 112L272 82";

function Forecast() {
  const clipId = useId();

  return (
    <>
      {[60, 110, 160, 210].map((y) => (
        <path key={y} className="art-gridline" d={`M16 ${y}H404`} />
      ))}
      <path className="art-area art-fade" style={delay(1.2)} d={`${HISTORY}V230H16Z`} />
      <path className="art-history art-draw art-slow" style={delay(0.1)} pathLength={1} d={HISTORY} />
      <path className="art-wire art-fade" style={delay(1.5)} d="M272 40V230" />
      <clipPath id={clipId}>
        <rect className="art-wipe" style={delay(1.7)} x="268" y="0" width="152" height="280" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <path className="art-predicted" d="M272 82L300 94L328 66L356 74L398 44" />
        <circle className="art-dot" cx="398" cy="44" r="6" />
      </g>
      <g className="art-label">
        <text x="16" y="258">History</text>
        <text x="404" y="258" textAnchor="end">Prediction</text>
      </g>
    </>
  );
}

// A car seen from above. Top-row cars drive in from below, bottom-row from above.
function Car({ col, row, at, leaving = false }: { col: number; row: 0 | 1; at: number; leaving?: boolean }) {
  const x = 40 + col * 68;
  const y = row ? 166 : 24;

  return (
    <g
      className={leaving ? "art-car-out" : "art-car-in"}
      style={{ ...delay(at), "--from": `${row ? -62 : 62}px` } as React.CSSProperties}
    >
      <rect className="art-car" x={x + 13} y={y + 9} width="42" height="72" rx="11" />
      <path className="art-glass" d={`M${x + 19} ${y + (row ? 66 : 24)}h30l-4 ${row ? -14 : 14}h-22Z`} />
      <path className="art-glass" d={`M${x + 23} ${y + (row ? 28 : 62)}h22l-2 ${row ? -9 : 9}h-18Z`} />
      <path className="art-mirror" d={`M${x + 13} ${y + (row ? 62 : 28)}h-5M${x + 55} ${y + (row ? 62 : 28)}h5`} />
    </g>
  );
}

function Parking() {
  return (
    <>
      {[24, 166].map((y) =>
        [0, 1, 2, 3, 4, 5].map((i) => (
          <path key={`${y}-${i}`} className="art-wire" d={`M${40 + i * 68} ${y}v90`} />
        )),
      )}
      <path className="art-wire" d="M40 24H380M40 256H380" />
      <path className="art-wire art-aisle" d="M24 140H396" />
      <Car col={0} row={0} at={0.1} />
      <Car col={2} row={0} at={0.35} />
      <Car col={3} row={1} at={0.6} />
      <Car col={1} row={1} at={0.85} />
      <Car col={4} row={0} at={1.1} />
      <Car col={2} row={1} at={1.7} leaving />
      <Car col={4} row={1} at={2.4} />
    </>
  );
}

const ART: Record<ProjectArtKind, { label: string; Drawing: () => React.JSX.Element }> = {
  fusion: { label: "Text, audio and visual signals merging into one fusion classifier", Drawing: Fusion },
  forecast: { label: "A price history line followed by a dashed prediction", Drawing: Forecast },
  parking: { label: "Cars checking in and out of parking slots", Drawing: Parking },
};

// Plays once when scrolled into view; hovering the card again replays it.
// With reduced motion it simply shows the finished picture.
export default function ProjectArt({ kind }: { kind: ProjectArtKind }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();
  const [replays, setReplays] = useState(0);
  const startedAt = useRef(0);

  useEffect(() => {
    if (inView) startedAt.current = performance.now();
  }, [inView]);

  useEffect(() => {
    const card = ref.current?.closest("article");
    if (!card || !inView || reduceMotion) return;

    const replay = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || performance.now() - startedAt.current < DURATION_MS) return;
      startedAt.current = performance.now();
      setReplays((n) => n + 1);
    };
    card.addEventListener("pointerenter", replay);
    return () => card.removeEventListener("pointerenter", replay);
  }, [inView, reduceMotion]);

  const phase = reduceMotion ? "" : inView ? "art-play" : "art-armed";
  const { label, Drawing } = ART[kind];

  return (
    <div ref={ref} className="my-auto py-5">
      {/* A new key remounts the SVG, which restarts its CSS animations. */}
      <svg key={replays} viewBox="0 0 420 280" role="img" aria-label={label} className={`project-art ${phase}`}>
        <Drawing />
      </svg>
    </div>
  );
}
