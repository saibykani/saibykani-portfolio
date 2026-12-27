/** The display face draws +, %, <, × and / as hairlines, so symbols borrow the body face. */
export default function Num({ children }: { children: string }) {
  return <>{children.split(/([+<~/%×x]+)/).map((p, i) => (i % 2 ? <span key={i} className="x">{p}</span> : p))}</>;
}
