/** Section title. Lines are set by hand so the stretch animation never re-wraps. */
export default function Heading({ lines, id }: { lines: string[]; id?: string }) {
  return (
    <h2 className="stretch" id={id}>
      {lines.map((l) => (
        <span key={l}>{l} </span>
      ))}
    </h2>
  );
}
