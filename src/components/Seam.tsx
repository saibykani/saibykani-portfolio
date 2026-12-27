/** Where the page turns from dark to light: the next part slides up like a sheet of paper. */
export default function Seam({ from, to }: { from: string; to: string }) {
  return <div aria-hidden="true" className="seam" style={{ backgroundColor: from }}><i style={{ background: to }} /></div>;
}
