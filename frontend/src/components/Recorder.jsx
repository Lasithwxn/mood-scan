import { useEffect, useRef, useState } from "react";

const MAX_SECONDS = 30;

export default function Recorder({ onRecorded }) {
  const [state, setState] = useState("idle"); // idle | recording
  const [seconds, setSeconds] = useState(0);
  const [err, setErr] = useState("");
  const rec = useRef(null);
  const chunks = useRef([]);
  const timer = useRef(null);
  const stream = useRef(null);

  const cleanup = () => {
    clearInterval(timer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
  };
  useEffect(() => cleanup, []);

  const stop = () => rec.current?.state === "recording" && rec.current.stop();

  const start = async () => {
    setErr("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      return setErr("Recording isn't supported in this browser. Please upload a file instead.");
    }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      return setErr("Microphone access was blocked. Allow it in your browser, or upload a file instead.");
    }
    chunks.current = [];
    const r = new MediaRecorder(stream.current);
    rec.current = r;
    r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
    r.onstop = () => {
      cleanup();
      setState("idle");
      const type = r.mimeType || "audio/webm";
      const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
      onRecorded(new File([new Blob(chunks.current, { type })], `recording.${ext}`, { type }));
    };
    r.start();
    setSeconds(0);
    setState("recording");
    timer.current = setInterval(() => {
      setSeconds((s) => {
        if (s + 1 >= MAX_SECONDS) stop();
        return s + 1;
      });
    }, 1000);
  };

  return (
    <div className="recorder">
      {state === "idle" ? (
        <button className="btn secondary" onClick={start}>🎙️ Record with microphone</button>
      ) : (
        <button className="btn rec" onClick={stop}>
          <span className="dot" /> Stop &amp; analyse · 0:{String(seconds).padStart(2, "0")}
        </button>
      )}
      {err && <p className="error" role="alert">{err}</p>}
    </div>
  );
}
