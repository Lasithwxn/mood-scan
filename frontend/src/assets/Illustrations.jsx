// Hand-built SVG scenes used on the advice cards and hero. No external image files needed,
// so they stay crisp at any size and load instantly on Vercel.

const W = 400;
const H = 240;

function Frame({ id, from, to, children, label }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid slice" className="illus">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      {children}
    </svg>
  );
}

const Stars = ({ n = 22 }) =>
  Array.from({ length: n }, (_, i) => (
    <circle key={i} cx={(i * 97) % W} cy={(i * 53) % 130} r={(i % 3) * 0.6 + 0.8} fill="#fff" opacity={0.35 + (i % 4) * 0.15} />
  ));

function Breathing() {
  return (
    <Frame id="br" from="#1e3a8a" to="#0f766e" label="Concentric circles expanding like a slow breath">
      {[96, 76, 56, 38].map((r, i) => (
        <circle key={r} cx="200" cy="120" r={r} fill="#a5f3fc" opacity={0.08 + i * 0.1} className="pulse" style={{ animationDelay: `${i * 0.5}s` }} />
      ))}
      <circle cx="200" cy="120" r="20" fill="#ecfeff" opacity="0.9" />
      <Stars n={14} />
    </Frame>
  );
}

function Mindful() {
  const petal = (a) => <ellipse key={a} cx="200" cy="118" rx="16" ry="46" fill="#f9a8d4" opacity="0.85" transform={`rotate(${a} 200 160) translate(0 -20)`} />;
  return (
    <Frame id="mi" from="#4c1d95" to="#be185d" label="A lotus flower floating on calm water">
      <Stars n={16} />
      <rect y="170" width={W} height="70" fill="#1e1b4b" opacity="0.5" />
      {[-60, -30, 0, 30, 60].map(petal)}
      <ellipse cx="200" cy="170" rx="110" ry="10" fill="#fff" opacity="0.12" />
      <ellipse cx="200" cy="190" rx="150" ry="8" fill="#fff" opacity="0.08" />
    </Frame>
  );
}

function Sleep() {
  return (
    <Frame id="sl" from="#0b1020" to="#312e81" label="Crescent moon over a quiet night sky">
      <Stars n={30} />
      <circle cx="280" cy="85" r="46" fill="#fef3c7" />
      <circle cx="302" cy="72" r="42" fill="#1b1f4d" />
      <path d="M0 200 Q100 160 200 195 T400 185 V240 H0Z" fill="#0b1020" opacity="0.8" />
      <path d="M0 220 Q120 190 240 218 T400 210 V240 H0Z" fill="#050816" />
    </Frame>
  );
}

function Nature() {
  return (
    <Frame id="na" from="#fde68a" to="#34d399" label="Sunrise over rolling green hills">
      <circle cx="270" cy="120" r="44" fill="#fff7ed" opacity="0.95" />
      <circle cx="270" cy="120" r="70" fill="#fff7ed" opacity="0.2" />
      <path d="M0 160 Q90 100 190 150 T400 140 V240 H0Z" fill="#10b981" opacity="0.85" />
      <path d="M0 190 Q120 140 240 185 T400 175 V240 H0Z" fill="#059669" />
      <path d="M0 220 Q150 180 300 215 T400 210 V240 H0Z" fill="#047857" />
      {[70, 110, 330].map((x, i) => (
        <g key={x} transform={`translate(${x} ${175 + (i % 2) * 14})`}>
          <rect x="-2" y="0" width="4" height="16" fill="#064e3b" />
          <circle cx="0" cy="-6" r="12" fill="#065f46" />
        </g>
      ))}
    </Frame>
  );
}

function Connect() {
  const person = (x, c) => (
    <g key={x}>
      <circle cx={x} cy="105" r="22" fill={c} />
      <path d={`M${x - 38} 190 Q${x} 120 ${x + 38} 190Z`} fill={c} opacity="0.9" />
    </g>
  );
  return (
    <Frame id="co" from="#fb7185" to="#f59e0b" label="Two people sitting close together with a heart between them">
      {person(150, "#fff1f2")}
      {person(250, "#ffedd5")}
      <path d="M200 95c-10-18-36-8-28 12 6 14 28 26 28 26s22-12 28-26c8-20-18-30-28-12z" fill="#fff" opacity="0.95" transform="translate(0 -22) scale(1)" />
      <ellipse cx="200" cy="200" rx="170" ry="12" fill="#000" opacity="0.1" />
    </Frame>
  );
}

function Hydrate() {
  return (
    <Frame id="hy" from="#0ea5e9" to="#14b8a6" label="Water drops and a glass of water">
      <path d="M200 40 C160 100 150 130 150 150 a50 50 0 0 0 100 0 C250 130 240 100 200 40Z" fill="#e0f2fe" opacity="0.92" />
      <path d="M178 140 a24 24 0 0 0 20 28" stroke="#0ea5e9" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.5" />
      {[[85, 70, 10], [320, 90, 14], [330, 170, 8], [70, 160, 12]].map(([x, y, r]) => (
        <path key={x} d={`M${x} ${y - r * 1.6} C${x - r} ${y - r * 0.2} ${x - r} ${y + r * 0.4} ${x} ${y + r * 0.8} C${x + r} ${y + r * 0.4} ${x + r} ${y - r * 0.2} ${x} ${y - r * 1.6}Z`} fill="#bae6fd" opacity="0.8" />
      ))}
      <path d="M0 215 Q100 195 200 212 T400 205 V240 H0Z" fill="#fff" opacity="0.15" />
    </Frame>
  );
}

function Professional() {
  return (
    <Frame id="pr" from="#134e4a" to="#1d4ed8" label="A supportive hand holding a heart">
      <Stars n={10} />
      <path d="M200 70c-14-26-52-12-40 18 9 20 40 40 40 40s31-20 40-40c12-30-26-44-40-18z" fill="#fda4af" />
      <circle cx="200" cy="100" r="62" fill="#fda4af" opacity="0.15" />
      {/* two cupped hands */}
      <path d="M92 150 Q110 205 200 208 Q290 205 308 150 Q250 182 200 182 Q150 182 92 150Z" fill="#fef3c7" />
      <path d="M118 160 Q200 196 282 160" stroke="#fcd34d" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
    </Frame>
  );
}

function Joy() {
  return (
    <Frame id="jo" from="#fbbf24" to="#f472b6" label="A bright sun with rays">
      <circle cx="200" cy="120" r="44" fill="#fffbeb" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="200" y1="46" x2="200" y2="26" stroke="#fffbeb" strokeWidth="6" strokeLinecap="round" transform={`rotate(${i * 30} 200 120)`} opacity="0.9" />
      ))}
      <path d="M0 210 Q100 180 200 205 T400 195 V240 H0Z" fill="#fff" opacity="0.2" />
    </Frame>
  );
}

const MAP = { breathing: Breathing, mindful: Mindful, sleep: Sleep, nature: Nature, connect: Connect, hydrate: Hydrate, professional: Professional, joy: Joy };

export function Illustration({ name }) {
  const Comp = MAP[name] || Mindful;
  return <Comp />;
}

/** Animated waveform orb for the hero. */
export function HeroArt() {
  const bars = Array.from({ length: 41 }, (_, i) => {
    const d = Math.abs(i - 20);
    return { x: 28 + i * 8.6, h: 14 + Math.max(0, 74 - d * 3.6) * (0.55 + 0.45 * Math.sin(i * 1.3)), delay: i * 0.05 };
  });
  return (
    <svg viewBox="0 0 400 300" className="hero-art" role="img" aria-label="Glowing sound waveform inside a soft orb">
      <defs>
        <radialGradient id="orb" cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor="#7c9cff" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#5eead4" stopOpacity="0.18" />
          <stop offset="1" stopColor="#0b1020" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c4b5fd" />
          <stop offset="1" stopColor="#5eead4" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="150" r="140" fill="url(#orb)" />
      <circle cx="200" cy="150" r="112" fill="none" stroke="#fff" strokeOpacity="0.08" />
      <circle cx="200" cy="150" r="140" fill="none" stroke="#fff" strokeOpacity="0.05" />
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={150 - b.h / 2} width="4.4" height={b.h} rx="2.2" fill="url(#bar)" className="bar" style={{ animationDelay: `${b.delay}s` }} />
      ))}
    </svg>
  );
}
