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
        <Seam from="var(--ink)" to="var(--pale)" />
        <Services />
        <Seam from="var(--pale)" to="var(--ink)" />
        <Automate />
        <LoadTest />
        <Seam from="var(--ink)" to="var(--pale)" />
        <Evaluate />
        <AiProjects />
        <Work />
        <Solved />
        <Seam from="var(--pale)" to="var(--ink)" />
        <Tools />
        <Seam from="var(--ink)" to="var(--pale)" />
        <Experience />
        <Certifications />
        <FitCheck />
        <SelfTest />
        <Seam from="var(--pale)" to="var(--ink)" />
        <BugHunt />
        <Contact />
      </main>
      <Reveals />
    </>
  );
}
