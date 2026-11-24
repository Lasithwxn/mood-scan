import { EMOTIONS, pct } from "../utils/emotions.js";

export default function EmotionBars({ emotions }) {
  return (
    <ul className="emotions" aria-label="Emotion breakdown">
      {emotions.map((e, i) => {
        const meta = EMOTIONS[e.label] || { label: e.label, emoji: "•", color: "#94a3b8" };
        return (
          <li key={e.label}>
            <span className="emo-name"><span aria-hidden="true">{meta.emoji}</span> {meta.label}</span>
            <span className="track">
              <span className="fill" style={{ width: `${Math.max(e.score * 100, 1)}%`, background: meta.color, animationDelay: `${i * 70}ms` }} />
            </span>
            <span className="emo-pct">{pct(e.score)}</span>
          </li>
        );
      })}
    </ul>
  );
}
