import Nav from "@/components/Nav";
import Reveals from "@/components/Reveals";
import Seam from "@/components/Seam";
import Hero from "@/components/sections/Hero";
import Automate from "@/components/sections/Automate";
import LoadTest from "@/components/sections/LoadTest";
import Evaluate from "@/components/sections/Evaluate";
import Work from "@/components/sections/Work";
import Solved from "@/components/sections/Solved";
import Experience from "@/components/sections/Experience";
import Certifications from "@/components/sections/Certifications";
import FitCheck from "@/components/sections/FitCheck";
import BugHunt from "@/components/sections/BugHunt";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <a className="skip" href="#automation">Skip to content</a>
      <Nav />
      <main>
        <Hero />
        <Seam from="var(--ink)" to="var(--indigo)" seed={1} />
        <Automate />
        <Seam from="var(--indigo)" to="var(--plum)" seed={2} />
        <LoadTest />
        <Seam from="var(--plum)" to="var(--crimson)" seed={3} />
        <Evaluate />
        <Seam from="var(--crimson)" to="var(--orange)" seed={4} />
        <Work />
        <Solved />
        <Seam from="var(--orange)" to="var(--amber)" seed={5} />
        <Experience />
        <Seam from="var(--amber)" to="var(--pale)" seed={6} />
        <Certifications />
        <FitCheck />
        <Seam from="var(--pale)" to="var(--ink)" seed={7} />
        <BugHunt />
        <Contact />
      </main>
      <Reveals />
    </>
  );
}
