import SiteNav from "@/components/SiteNav";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Agents from "@/components/Agents";
import Projects from "@/components/Projects";
import Stack from "@/components/Stack";
import Career from "@/components/Career";
import Contact from "@/components/Contact";
import SiteFooter from "@/components/SiteFooter";
import Pulso from "@/components/Pulso";

export default function Home() {
  return (
    <>
      <SiteNav />
      <main id="conteudo">
        <Hero />
        <About />
        <Agents />
        <Projects />
        <Stack />
        <Career />
        <Contact />
      </main>
      <SiteFooter />
      <Pulso />
    </>
  );
}
