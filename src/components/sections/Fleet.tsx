import s from "./Fleet.module.css";

const YS = [50, 125, 200, 275, 350];
const v = (o: Record<string, string | number>) => o as React.CSSProperties;

/** One controller, five load machines, one payment system: how a big JMeter run is wired. */
export default function Fleet() {
  return (
    <svg viewBox="0 0 640 430" className={s.fleet} data-live="off" role="img" aria-label="One JMeter controller tells five machines when to start, and all five send payments to the system being tested.">
      <g fill="none" strokeLinecap="round">
        {YS.map((y, i) => (
          <g key={y}>
            <path d={`M96 200C170 200 170 ${y} 246 ${y}`} className={s.wire} />
            <path d={`M96 200C170 200 170 ${y} 246 ${y}`} pathLength="100" className={s.order} style={v({ "--k": i })} />
            <path d={`M314 ${y}C410 ${y} 410 200 500 200`} className={s.wire} />
            {[0, 1, 2].map((n) => <path key={n} data-n={n} d={`M314 ${y}C410 ${y} 410 200 500 200`} pathLength="100" className={s.shot} style={v({ "--k": i * 0.23 + n * 0.62 })} />)}
          </g>
        ))}
      </g>
      <g className={s.boss}><rect x="24" y="162" width="76" height="76" rx="14" fill="#8ab4ff" /><path d="M52 180l26 20-26 20z" fill="#0a0f1c" /></g>
      {YS.map((y, i) => (
        <g key={y} className={s.machine} style={v({ "--k": i })}>
          <rect x="246" y={y - 24} width="68" height="48" rx="9" fill="#eef1f6" />
          {[0, 1, 2, 3, 4].map((n) => <rect key={n} x={256 + n * 10} y={y - 12} width="6" height="24" rx="2" fill="#2450b8" className={s.bar} style={v({ "--k": i * 0.3 + n * 0.17 })} />)}
        </g>
      ))}
      {[0, 1, 2].map((i) => <circle key={i} cx="556" cy="200" r="50" fill="none" stroke="#2f62e8" strokeWidth="2.5" className={s.hit} style={v({ "--k": i })} />)}
      <g className={s.target}><circle cx="556" cy="200" r="50" fill="#2f62e8" /><path d="M536 178h40M536 193h40M536 178c30 0 30 29 0 29l26 24" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g>
      <g className={s.words}><text x="62" y="268">Controller</text><text x="280" y="412">Load machines</text><text x="556" y="284">Payments</text></g>
    </svg>
  );
}
