import { HeroArt } from "../assets/Illustrations.jsx";

export default function Hero() {
  return (
    <header className="hero">
      <div className="hero-copy">
        <span className="chip">Voice &amp; video wellbeing check</span>
        <h1>How are you <em>really</em> feeling?</h1>
        <p>
          Share a short voice note or video. Mood Scan listens to the tone of your voice, estimates your emotions and
          stress level, and offers gentle, practical care tips.
        </p>
        <a className="btn" href="#try">Start a check-in</a>
        <ul className="hero-points">
          <li>🔒 Not stored</li>
          <li>⏱️ Results in seconds</li>
          <li>🧠 Powered by WavLM</li>
        </ul>
      </div>
      <HeroArt />
    </header>
  );
}
