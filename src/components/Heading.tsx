/** Section title. Lines are set by hand so the stretch animation never re-wraps. */
export default function Heading({ lines, as: Tag = "h2" }: { lines: string[]; as?: "h1" | "h2" }) {
  return (
    <Tag className="stretch">
      {lines.map((l) => (
        <span key={l}>{l} </span>
      ))}
    </Tag>
  );
}
