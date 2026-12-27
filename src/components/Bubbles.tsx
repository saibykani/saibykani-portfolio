import s from "./Bubbles.module.css";

/** Soap-glass spheres drifting on their own depth. Each spot is [left %, top %, size in rem]. */
export default function Bubbles({ spots }: { spots: [number, number, number][] }) {
  return (
    <div className={s.field} aria-hidden="true" data-live="off">
      {spots.map(([x, y, r], i) => (
        <span key={i} style={{ left: `${x}%`, top: `${y}%`, "--r": `${r}rem`, "--i": i } as React.CSSProperties}><i /></span>
      ))}
    </div>
  );
}
