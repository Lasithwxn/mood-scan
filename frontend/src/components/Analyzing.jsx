import { useEffect, useState } from "react";

const STEPS = ["Reading your recording", "Listening to tone and pace", "Estimating emotions", "Preparing your wellbeing tips"];

export default function Analyzing({ fileName, onCancel }) {
  const [i, setI] = useState(0);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const a = setInterval(() => setI((n) => Math.min(n + 1, STEPS.length - 1)), 2500);
    const b = setTimeout(() => setSlow(true), 12000);
    return () => { clearInterval(a); clearTimeout(b); };
  }, []);

  return (
    <section className="card analyzing" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <h2>{STEPS[i]}…</h2>
      <p className="muted">{fileName}</p>
      {slow && <p className="muted small">The first analysis can take up to a minute while the model wakes up. Thanks for your patience.</p>}
      <button className="link" onClick={onCancel}>Cancel</button>
    </section>
  );
}
