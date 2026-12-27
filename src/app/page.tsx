import Aurora from "@/components/Aurora";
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
      <Aurora />
      <Nav />
      <main>
        <Hero />
        <Services />
        <Seam stops={["var(--ink)", "var(--indigo)"]} />
        <Automate />
        <Seam stops={["var(--indigo)", "var(--plum)"]} />
        <LoadTest />
        <Seam stops={["var(--plum)", "var(--crimson)"]} />
        <Evaluate />
        <AiProjects />
        <Seam stops={["var(--crimson)", "var(--orange)"]} />
        <Work />
        <Solved />
        <Tools />
        <Seam stops={["var(--orange)", "var(--amber)"]} />
        <Experience />
        <Seam stops={["var(--amber)", "var(--pale)"]} />
        <Certifications />
        <FitCheck />
        <SelfTest />
        <Seam tall stops={["var(--pale)", "var(--amber)", "var(--orange)", "var(--crimson)", "var(--plum)", "var(--ink)"]} />
        <BugHunt />
        <Contact />
      </main>
      <Reveals />
    </>
  );
}
