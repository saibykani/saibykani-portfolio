/** Section title. Lines are set by hand so the arrival never re-wraps. *Stars* mark the second-ink italic. */
export default function Heading({ lines, as: Tag = "h2" }: { lines: string[]; as?: "h1" | "h2" }) {
  return (
    <Tag className="stretch">
      {lines.map((l) => (
        <span key={l}><i>{l.split("*").map((p, i) => (i % 2 ? <em key={i} className="accent">{p}</em> : p))}</i> </span>
      ))}
    </Tag>
  );
}
