import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import FlightLog from "@/components/FlightLog";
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
      <Statement />
      <FlightLog />
      <Team />
      <News />
      <Gallery />
      <Contact />
    </main>
    <Footer />
  </>
);

export default Index;
