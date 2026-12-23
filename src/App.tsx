import { useEffect, useState } from "react";
import Preloader from "./components/Preloader";
import Header from "./components/Header";
import Hero from "./components/Hero";
import ModelLab from "./components/ModelLab";
import MotionReel from "./components/MotionReel";
import Capabilities from "./components/Capabilities";
import Process from "./components/Process";
import Footer from "./components/Footer";

export default function App() {
  const [booted, setBooted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setBooted(true), 2400);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative min-h-screen bg-obsidian text-bone">
      {!booted && <Preloader />}
      <Header />
      <main className="relative z-10">
        <Hero />
        <ModelLab />
        <MotionReel />
        <Capabilities />
        <Process />
      </main>
      <Footer />
    </div>
  );
}
