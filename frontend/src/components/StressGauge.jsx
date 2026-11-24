import { useEffect, useState } from "react";
import { STRESS_COLORS } from "../utils/emotions.js";

// Semicircle gauge. Arc length is animated from 0 to score/100.
export default function StressGauge({ score, level, label }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(score));
    return () => cancelAnimationFrame(id);
  }, [score]);

  const R = 90;
  const C = Math.PI * R;
  const color = STRESS_COLORS[level] || "#7c9cff";

  return (
    <div className="gauge" role="img" aria-label={`Stress level ${label}, ${Math.round(score)} out of 100`}>
      <svg viewBox="0 0 220 130">
        <path d="M20 110 A90 90 0 0 1 200 110" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="16" strokeLinecap="round" />
        <path
          d="M20 110 A90 90 0 0 1 200 110"
          fill="none"
          stroke={color}
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - shown / 100)}
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)", filter: `drop-shadow(0 0 8px ${color}88)` }}
        />
      </svg>
      <div className="gauge-text">
        <span className="gauge-score">{Math.round(score)}</span>
        <span className="gauge-label" style={{ color }}>{label} stress</span>
      </div>
    </div>
  );
}
