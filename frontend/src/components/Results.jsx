import StressGauge from "./StressGauge.jsx";
import EmotionBars from "./EmotionBars.jsx";
import Timeline from "./Timeline.jsx";
import AdviceCard from "./AdviceCard.jsx";
import { EMOTIONS, STATUS, pct } from "../utils/emotions.js";

export default function Results({ data, fileName, isSample, onReset }) {
  const status = STATUS[data.wellbeing.status] || STATUS.watch;
  const dom = EMOTIONS[data.dominant.label] || { label: data.dominant.label, emoji: "•" };

  return (
    <div className="results">
      <div className="results-head">
        <div>
          <h2>Your results</h2>
          <p className="muted small">
            {isSample ? "Sample data" : fileName} · {data.duration_seconds}s analysed
          </p>
        </div>
        <button className="btn secondary" onClick={onReset}>Analyse another</button>
      </div>

      <div className="grid-top">
        <section className="card center">
          <StressGauge score={data.stress.score} level={data.stress.level} label={data.stress.label} />
          <div className="dominant">
            <span className="big-emoji" aria-hidden="true">{dom.emoji}</span>
            <div>
              <div className="small muted">Strongest emotion</div>
              <strong>{dom.label}</strong> <span className="muted">· {pct(data.dominant.score)}</span>
            </div>
          </div>
        </section>

        <section className="card">
          <h3>Emotion breakdown</h3>
          <EmotionBars emotions={data.emotions} />
        </section>
      </div>

      <section className="card status" style={{ "--accent": status.color }}>
        <div className="status-icon" aria-hidden="true">{status.icon}</div>
        <div>
          <span className="chip">{status.chip}</span>
          <h3>{data.wellbeing.headline}</h3>
          <p>{data.wellbeing.summary}</p>
        </div>
      </section>

      <Timeline points={data.timeline} />

      <h2 className="section-title">Care tips for you</h2>
      <div className="advice-grid">
        {data.advice.map((a) => <AdviceCard key={a.id} item={a} />)}
      </div>

      <p className="disclaimer">⚕️ {data.disclaimer} If you're worried about your health, please talk to a qualified professional. In an emergency, contact your local emergency number.</p>
    </div>
  );
}
