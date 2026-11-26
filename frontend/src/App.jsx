import { useEffect, useRef, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import Hero from "./components/Hero.jsx";
import Uploader from "./components/Uploader.jsx";
import Analyzing from "./components/Analyzing.jsx";
import Results from "./components/Results.jsx";
import { analyzeFile, warmUp } from "./api/client.js";
import { SAMPLE_RESULT } from "./data/sample.js";

export default function App() {
  const [phase, setPhase] = useState("idle"); // idle | analyzing | done
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [isSample, setIsSample] = useState(false);
  const [error, setError] = useState("");
  const abort = useRef(null);

  useEffect(() => { warmUp(); }, []); // wake a sleeping free-tier backend early

  useEffect(() => {
    if (phase === "done") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [phase]);

  const run = async (f) => {
    setError(""); setFile(f); setIsSample(false); setPhase("analyzing");
    abort.current = new AbortController();
    try {
      setResult(await analyzeFile(f, { signal: abort.current.signal }));
      setPhase("done");
    } catch (e) {
      if (e.name === "AbortError") return;
      setError(e.message);
      setPhase("idle");
    }
  };

  const cancel = () => { abort.current?.abort(); setPhase("idle"); };
  const reset = () => { setPhase("idle"); setResult(null); setError(""); };
  const sample = () => { setResult(SAMPLE_RESULT); setIsSample(true); setPhase("done"); };

  return (
    <div className="page">
      <nav className="nav">
        <span className="logo"><span className="logo-dot" /> Mood Scan</span>
        <a href="https://github.com/" target="_blank" rel="noreferrer" className="nav-link">GitHub</a>
      </nav>

      <main>
        {phase === "idle" && (
          <>
            <Hero />
            <Uploader onFile={run} onSample={sample} error={error} />
            <HowItWorks />
          </>
        )}
        {phase === "analyzing" && <Analyzing fileName={file?.name} onCancel={cancel} />}
        {phase === "done" && result && <Results data={result} fileName={file?.name} isSample={isSample} onReset={reset} />}
      </main>

      <footer className="footer">
        Mood Scan is an educational project, not a medical device, and cannot diagnose any condition.
      </footer>
      <Analytics />
    </div>
  );
}

function HowItWorks() {
  const steps = [
    ["1", "Share", "Record or upload a voice note or video of you speaking."],
    ["2", "Analyse", "A speech model reads tone, pace and energy to estimate eight emotions."],
    ["3", "Understand", "See your stress level, emotion mix and caring, practical tips."],
  ];
  return (
    <section className="how" aria-labelledby="how-title">
      <h2 id="how-title">How it works</h2>
      <ol>
        {steps.map(([n, t, d]) => (
          <li key={n} className="card"><span className="num">{n}</span><h3>{t}</h3><p className="muted">{d}</p></li>
        ))}
      </ol>
    </section>
  );
}
