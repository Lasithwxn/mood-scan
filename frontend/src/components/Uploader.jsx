import { useRef, useState } from "react";
import Recorder from "./Recorder.jsx";

const MAX_MB = 25;
const ACCEPT = "audio/*,video/*,.wav,.mp3,.m4a,.aac,.ogg,.opus,.flac,.webm,.mp4,.mov,.mkv";

export default function Uploader({ onFile, onSample, error }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [localError, setLocalError] = useState("");

  const handle = (file) => {
    setLocalError("");
    if (!file) return;
    if (!/^(audio|video)\//.test(file.type) && !/\.(wav|mp3|m4a|aac|ogg|opus|flac|webm|mp4|mov|mkv)$/i.test(file.name)) {
      return setLocalError("Please choose an audio or video file.");
    }
    if (file.size > MAX_MB * 1024 * 1024) return setLocalError(`That file is over ${MAX_MB} MB. Try a shorter clip.`);
    onFile(file);
  };

  return (
    <section id="try" className="card uploader" aria-labelledby="upload-title">
      <h2 id="upload-title">Check in with your voice</h2>
      <p className="muted">Speak naturally for 5-30 seconds, or upload a voice note or video. Your file is analysed once and not stored.</p>

      <div
        className={`drop ${drag ? "drag" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files?.[0]); }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
      >
        <div className="drop-icon" aria-hidden="true">⬆</div>
        <strong>Drop a voice or video file here</strong>
        <span className="muted">or click to browse · WAV, MP3, M4A, MP4, MOV, WEBM · up to {MAX_MB} MB</span>
        <input ref={inputRef} type="file" accept={ACCEPT} hidden onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ""; }} />
      </div>

      <div className="or"><span>or</span></div>
      <Recorder onRecorded={handle} />

      {(localError || error) && <p className="error" role="alert">{localError || error}</p>}

      <button className="link" onClick={onSample}>See a sample result</button>
    </section>
  );
}
