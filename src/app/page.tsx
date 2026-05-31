import GlobalBg from "@/components/GlobalBg/GlobalBg";
import Header from "@/components/Header/Header";
import Hero from "@/components/Hero/Hero";
import Trust from "@/components/Trust/Trust";
import Services from "@/components/Services/Services";
import TechVisuals from "@/components/TechVisuals/TechVisuals";
import Comparison from "@/components/Comparison/Comparison";
import Ecosystem from "@/components/Ecosystem/Ecosystem";
import Testimonials from "@/components/Testimonials/Testimonials";
import Preview from "@/components/Preview/Preview";
import FutureMap from "@/components/FutureMap/FutureMap";
import CTA from "@/components/CTA/CTA";
import Footer from "@/components/Footer/Footer";

export default function Home() {
  return (
    <>
      {/* Fixed cinematic ambient background — video frames + scanline grid */}
      <GlobalBg />

      {/* Floating Glass Header */}
      <Header />
      
      {/* Cinematic Main Flow */}
      {/* overflowX must be `clip`, not `hidden` — `hidden` forces overflow-y to
          compute to `auto`, turning <main> into a scroll container and breaking
          the sticky left column in the Services section. `clip` avoids that. */}
      <main style={{ width: "100%", overflowX: "clip" }}>
        
        {/* Scene 1: Hero Cinematic Intro */}
        <Hero />
        
        {/* Scene 2: Trust & Social Proof */}
        <Trust />
        
        {/* Scene 3: "What We Do" Immersive Section */}
        <Services />

        {/* Scene 3.5: AI Technology Visual Showcase */}
        <TechVisuals />

        {/* Scene 4: Traditional vs. ShelfCure */}
        <Comparison />
        
        {/* Scene 5: Interactive Product Ecosystem */}
        <Ecosystem />
        
        {/* Scene 6: Client Success Stories */}
        <Testimonials />
        
        {/* Scene 7: Live Software Preview */}
        <Preview />
        
        {/* Scene 8: The Future of Healthcare */}
        <FutureMap />
        
        {/* Scene 9: Call to Action Ending */}
        <CTA />
        
        {/* Scene 10: Futuristic Footer */}
        <Footer />
        
      </main>
    </>
  );
}
