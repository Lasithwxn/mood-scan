export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

/** Wake a sleeping backend (free hosts pause idle servers). Never throws. */
export async function warmUp() {
  try {
    const res = await fetch(`${API_URL}/health`, { signal: AbortSignal.timeout(60000) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export async function analyzeFile(file, { signal } = {}) {
  const body = new FormData();
  body.append("file", file, file.name || "recording.webm");

  let res;
  try {
    res = await fetch(`${API_URL}/api/analyze`, { method: "POST", body, signal });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new Error("Can't reach the analysis server. It may be starting up. Please try again in a moment.");
  }

  if (!res.ok) {
    let detail = "Something went wrong while analysing your recording.";
    try {
      const data = await res.json();
      if (typeof data.detail === "string") detail = data.detail;
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }
  return res.json();
}
