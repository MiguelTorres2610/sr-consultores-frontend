import { Routes, Route } from "react-router-dom";
import { useTheme } from "./theme/useTheme";
import { C } from "./theme/tokens";
import { Header } from "./features/landing/Header";
import { Hero } from "./features/landing/Hero";
import { About } from "./features/landing/About";
import { Services } from "./features/landing/Services";
import { Projects } from "./features/landing/Projects";
import { MissionVision } from "./features/landing/MissionVision";
import { Team } from "./features/landing/Team";
import { Contact } from "./features/contact/Contact";
import { Footer } from "./components/layout/Footer";
import SystemApp from "./features/system/SystemApp";

function LandingPage() {
  const { dark, toggle } = useTheme();
  return (
    <div className="min-h-screen font-sans" style={{ background: C.bg }}>
      <Header dark={dark} toggle={toggle} />
      <main>
        <Hero />
        <About />
        <Services />
        <Projects />
        <MissionVision />
        <Team />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/app/*" element={<SystemApp />} />
    </Routes>
  );
}
