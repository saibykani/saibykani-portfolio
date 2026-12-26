/** The display face draws +, %, <, × and / very small, so symbols borrow the body face. */
export default function Num({ children }: { children: string }) {
  return <>{children.split(/([+<~/%×]+)/).map((p, i) => (i % 2 ? <span key={i} className="x">{p}</span> : p))}</>;
}
