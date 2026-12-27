/** One temperature melting into the next. `via` keeps long jumps on the thermal scale. */
export default function Seam({ stops, tall = false }: { stops: string[]; tall?: boolean }) {
  return <div aria-hidden="true" className="seam" data-tall={tall || undefined} style={{ background: `linear-gradient(in oklab, ${stops.join(", ")})` }} />;
}
