import { EMOTIONS } from "../utils/emotions.js";

// Tiny line chart: stress over the recording, one point per 3-second window.
export default function Timeline({ points }) {
  if (!points || points.length < 2) return null;
  const W = 520, H = 120, P = 16;
  const x = (i) => P + (i * (W - 2 * P)) / (points.length - 1);
  const y = (v) => H - P - (v / 100) * (H - 2 * P);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i)} ${y(p.stress)}`).join(" ");
  const area = `${line} L${x(points.length - 1)} ${H - P} L${x(0)} ${H - P}Z`;

  return (
    <figure className="timeline">
      <figcaption>Stress across your recording</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Line chart of stress score over time">
        <defs>
          <linearGradient id="tl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7c9cff" stopOpacity=".45" />
            <stop offset="1" stopColor="#7c9cff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[25, 50, 75].map((g) => (
          <line key={g} x1={P} x2={W - P} y1={y(g)} y2={y(g)} stroke="#fff" strokeOpacity=".07" />
        ))}
        <path d={area} fill="url(#tl)" />
        <path d={line} fill="none" stroke="#a5b4fc" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={i} cx={x(i)} cy={y(p.stress)} r="4.5" fill={EMOTIONS[p.emotion]?.color || "#fff"} stroke="#0b1020" strokeWidth="2">
            <title>{`${p.t}s · ${EMOTIONS[p.emotion]?.label || p.emotion} · stress ${Math.round(p.stress)}`}</title>
          </circle>
        ))}
      </svg>
      <div className="axis"><span>0s</span><span>{points[points.length - 1].t + 3}s</span></div>
    </figure>
  );
}
