export const EMOTIONS = {
  calm: { label: "Calm", emoji: "😌", color: "#5eead4" },
  happy: { label: "Happy", emoji: "😊", color: "#fcd34d" },
  neutral: { label: "Neutral", emoji: "😐", color: "#94a3b8" },
  surprised: { label: "Surprised", emoji: "😲", color: "#f9a8d4" },
  sad: { label: "Sad", emoji: "😢", color: "#7c9cff" },
  fearful: { label: "Anxious / fearful", emoji: "😰", color: "#c4b5fd" },
  angry: { label: "Angry", emoji: "😠", color: "#fb7185" },
  disgust: { label: "Disgust", emoji: "😖", color: "#a3e635" },
};

export const STRESS_COLORS = {
  low: "#5eead4",
  moderate: "#fcd34d",
  elevated: "#fb923c",
  high: "#fb7185",
};

export const STATUS = {
  healthy: { color: "#5eead4", icon: "🌿", chip: "Healthy" },
  watch: { color: "#fcd34d", icon: "🌤️", chip: "Keep an eye on it" },
  attention: { color: "#fb923c", icon: "🧡", chip: "Needs care" },
};

export const pct = (v) => `${Math.round(v * 100)}%`;
