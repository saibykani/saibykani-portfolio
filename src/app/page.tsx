import Nav from "@/components/Nav";
import Reveals from "@/components/Reveals";
import Seam from "@/components/Seam";
import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import SelfTest from "@/components/sections/SelfTest";
import Automate from "@/components/sections/Automate";
import LoadTest from "@/components/sections/LoadTest";
import Evaluate from "@/components/sections/Evaluate";
import AiProjects from "@/components/sections/AiProjects";
import Work from "@/components/sections/Work";
import Solved from "@/components/sections/Solved";
import Tools from "@/components/sections/Tools";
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
        <Services />
        <Seam from="var(--ink)" to="var(--indigo)" />
        <Automate />
        <Seam from="var(--indigo)" to="var(--deep)" />
        <LoadTest />
        <Seam from="var(--deep)" to="var(--crimson)" />
        <Evaluate />
        <AiProjects />
        <Seam from="var(--crimson)" to="var(--orange)" />
        <Work />
        <Solved />
        <Tools />
        <Seam from="var(--orange)" to="var(--sky)" />
        <Experience />
        <Seam from="var(--sky)" to="var(--pale)" />
        <Certifications />
        <FitCheck />
        <SelfTest />
        <Seam tall from="var(--pale)" to="var(--ink)" />
        <BugHunt />
        <Contact />
      </main>
      <Reveals />
    </>
  );
}
