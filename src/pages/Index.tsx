import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Capabilities from "@/components/Capabilities";
import Featured from "@/components/Featured";
import Team from "@/components/Team";
import News from "@/components/News";
import Gallery from "@/components/Gallery";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

const Index = () => (
  <>
    <Nav />
    <main>
      <Hero />
      <Capabilities />
      <Featured />
      <Team />
      <News />
      <Gallery />
      <Contact />
    </main>
    <Footer />
  </>
);

export default Index;
