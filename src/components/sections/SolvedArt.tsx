import { seeded, thermal } from "@/lib/thermal";
import s from "./Solved.module.css";

const v = (o: Record<string, string | number>) => o as React.CSSProperties;

export default function SolvedArt({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 440 400" aria-hidden="true">
      {[<Clock key="0" />, <Leak key="1" />, <Flaky key="2" />, <Late key="3" />, <Ledgers key="4" />][n]}
    </svg>
  );
}

/* A dial that runs from two days down to three hours */
function Clock() {
  const ticks = Array.from({ length: 48 }, (_, i) => i);
  return (
    <g>
      {ticks.map((i) => (
        <rect key={i} x="215" y="34" width="10" height="42" rx="5" fill={i < 3 ? "#8ab4ff" : thermal(0.35 + (i / 48) * 0.62)} transform={`rotate(${i * 7.5} 220 200)`} className={i >= 3 ? s.tickOff : s.tickOn} style={v({ "--k": 48 - i })} />
      ))}
      <g className={s.hand}><rect x="215" y="100" width="10" height="106" rx="5" fill="#eef1f6" /></g>
      <circle cx="220" cy="200" r="15" fill="#eef1f6" />
    </g>
  );
}

/* Memory climbing, wave by wave, to the brim */
function Leak() {
  const wave = "M-440 0C-385 -26 -330 -26 -275 0S-165 26 -110 0S0 -26 55 0S165 26 220 0S330 -26 385 0S495 26 550 0S660 -26 715 0V460H-440Z";
  return (
    <g>
      <defs>
        <clipPath id="tank"><rect x="80" y="30" width="280" height="340" rx="44" /></clipPath>
        <linearGradient id="heat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eef1f6" /><stop offset=".25" stopColor="#8ab4ff" /><stop offset=".55" stopColor="#5b8cff" /><stop offset="1" stopColor="#2f62e8" /></linearGradient>
      </defs>
      <g clipPath="url(#tank)">
        <rect x="80" y="30" width="280" height="340" fill="#131c33" />
        <g className={s.rise}><path d={wave} fill="#2f62e8" className={s.slosh} style={v({ "--d": "5s" })} transform="translate(0 -14)" /><path d={wave} fill="url(#heat)" className={s.slosh} style={v({ "--d": "3.4s" })} /></g>
        {[130, 175, 230, 285, 320].map((x, i) => <circle key={x} cx={x} cy="380" r={5 + (i % 3) * 3} fill="#eef1f6" className={s.bubble} style={v({ "--k": i })} />)}
      </g>
      <rect x="80" y="30" width="280" height="340" rx="44" fill="none" stroke="#eef1f6" strokeWidth="6" />
    </g>
  );
}

/* A wall of test results that stops flickering */
function Flaky() {
  const rnd = seeded(12);
  return (
    <g>
      {Array.from({ length: 80 }, (_, i) => {
        const bad = rnd() > 0.62;
        return <rect key={i} x={20 + (i % 10) * 41} y={36 + Math.floor(i / 10) * 41} width="32" height="32" rx="8" fill="#5fd6a0" className={bad ? s.flaky : s.steady} style={v({ "--k": (rnd() * 1.6).toFixed(2) })} />;
      })}
    </g>
  );
}

/* A question sent, a long wait, an answer */
function Late() {
  return (
    <g>
      <path d="M100 200C160 90 280 90 340 200" fill="none" stroke="#eef1f6" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" opacity=".6" />
      <path d="M340 200C280 310 160 310 100 200" fill="none" stroke="#eef1f6" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" opacity=".6" />
      {[0, 1, 2].map((k) => <circle key={k} cx="100" cy="200" r="52" fill="none" stroke="#8ab4ff" strokeWidth="4" className={s.ping} style={v({ "--k": k })} />)}
      <circle cx="100" cy="200" r="52" fill="#8ab4ff" />
      <path d="M78 201l16 16 30-33" fill="none" stroke="#0a0f1c" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" className={s.got} pathLength="1" />
      <g><path d="M288 176L340 142l52 34v12H288zM298 196h14v44h-14zM333 196h14v44h-14zM368 196h14v44h-14zM288 248h104v13H288z" fill="#eef1f6" /></g>
      <circle r="13" fill="#5fd6a0" className={s.reply} />
    </g>
  );
}

/* Two columns of entries; the odd one out is found and lined up */
function Ledgers() {
  const w = [120, 96, 134, 88, 126, 104, 116];
  return (
    <g>
      {w.map((x, i) => {
        const y = 38 + i * 48;
        const odd = i === 4;
        return (
          <g key={i}>
            <rect x={190 - x} y={y} width={x} height="32" rx="8" fill={thermal(0.5 + i * 0.06)} className={s.left} style={v({ "--k": i })} />
            <rect x="250" y={y} width={x} height="32" rx="8" fill={thermal(0.5 + i * 0.06)} className={odd ? s.odd : s.right} style={v({ "--k": i })} />
            <path d={`M203 ${y + 16}h34`} stroke="#5fd6a0" strokeWidth="6" strokeLinecap="round" className={odd ? s.linkOdd : s.link} style={v({ "--k": i })} />
          </g>
        );
      })}
    </g>
  );
}
