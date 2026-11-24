// Sample response used by the "See a sample result" button (works without a backend).
export const SAMPLE_RESULT = {
  duration_seconds: 12.0,
  windows: 4,
  emotions: [
    { label: "fearful", score: 0.34 },
    { label: "sad", score: 0.24 },
    { label: "neutral", score: 0.16 },
    { label: "angry", score: 0.11 },
    { label: "calm", score: 0.07 },
    { label: "surprised", score: 0.04 },
    { label: "disgust", score: 0.03 },
    { label: "happy", score: 0.01 },
  ],
  dominant: { label: "fearful", score: 0.34 },
  stress: { score: 62.4, level: "elevated", label: "Elevated" },
  wellbeing: {
    status: "attention",
    headline: "Worth paying attention to",
    summary:
      "This recording shows noticeable signs of stress or low mood. Please be kind to yourself, try the steps below, and consider speaking to someone if this feels familiar.",
  },
  advice: [
    {
      id: "breathing", image: "breathing", title: "Slow your breathing",
      body: "Slow, long exhales switch on the body's rest-and-digest response and can ease tension within minutes.",
      steps: ["Breathe in through your nose for 4 seconds.", "Hold gently for 4 seconds.", "Breathe out slowly through your mouth for 6-8 seconds.", "Repeat for 2-5 minutes, twice a day or whenever you feel wound up."],
    },
    {
      id: "mindful", image: "mindful", title: "Take a mindful pause",
      body: "Grounding pulls attention out of racing thoughts and back into the present moment.",
      steps: ["Name 5 things you can see, 4 you can touch, 3 you can hear.", "Relax your jaw, drop your shoulders, unclench your hands.", "Try a 5-10 minute guided meditation or body scan."],
    },
    {
      id: "professional", image: "professional", title: "Consider professional support",
      body: "If stress, sadness or anxiety lasts more than two weeks or gets in the way of daily life, a doctor or mental-health professional can help. Asking for help is a strength.",
      steps: ["Book an appointment with a GP, counsellor or psychologist (many universities offer free counselling).", "Write down your symptoms, how long they've lasted, and what makes them better or worse.", "If you ever feel unsafe or think about harming yourself, contact your local emergency number or a crisis line right away (findahelpline.com lists services by country)."],
    },
    {
      id: "connect", image: "connect", title: "Talk to someone you trust",
      body: "Sharing what you're carrying with a friend, family member or mentor lightens the load more than most people expect.",
      steps: ["Message or call one person today, even for 10 minutes.", "Say plainly how you've been feeling; you don't need a solution.", "Join a group, club or class to make regular, low-pressure contact."],
    },
    {
      id: "sleep", image: "sleep", title: "Protect your sleep",
      body: "Poor sleep amplifies stress and low mood, and stress in turn disrupts sleep. Breaking the loop helps both.",
      steps: ["Keep a regular bedtime and wake-up time, even at weekends.", "Put screens away 60 minutes before bed and keep the room cool and dark.", "Limit caffeine after midday and heavy meals late at night.", "Aim for 7-9 hours; if you regularly can't sleep, mention it to a doctor."],
    },
  ],
  timeline: [
    { t: 0, stress: 48, emotion: "neutral" },
    { t: 3, stress: 61, emotion: "sad" },
    { t: 6, stress: 71, emotion: "fearful" },
    { t: 9, stress: 69, emotion: "fearful" },
  ],
  disclaimer: "Mood Scan is an educational tool, not a medical device. It cannot diagnose any condition.",
};
