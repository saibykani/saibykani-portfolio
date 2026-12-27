import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Heading from "@/components/Heading";
import Nav from "@/components/Nav";
import Reveals from "@/components/Reveals";
import { PLAYS } from "@/lib/playbook";
import Plays from "./Plays";
import s from "./playbook.module.css";

const title = "Payment testing playbook | Sai Krishna Bykani";
const description = `${PLAYS.length} practical checks for UPI, cards, refunds, settlement, load and AI answers. Filter and copy them.`;
export const metadata: Metadata = { title, description, alternates: { canonical: "/playbook" }, openGraph: { title, description, url: "/playbook", images: ["/og.jpg"] } };

export default function PlaybookPage() {
  return (
    <>
      <a className="skip" href="#plays">Skip to content</a>
      <Nav path="/playbook" />
      <main className={s.page}>
        <header className={`wrap ${s.head}`}>
          <Heading as="h1" lines={["The payment", "testing playbook."]} />
          <p className="lede">The checks I reach for first when money is moving. Pick an area, tick what you want, and copy it into your own test plan.</p>
        </header>
        <Plays />
      </main>
      <Footer />
      <Reveals />
    </>
  );
}
