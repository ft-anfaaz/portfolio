import { MotionConfig } from "framer-motion";
import CircuitBackground from "./components/CircuitBackground";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import AboutSection from "./components/AboutSection";
import ExperienceSection from "./components/ExperienceSection";
import EducationSection from "./components/EducationSection";
import CertificationsSection from "./components/CertificationsSection";
import ServicesSection from "./components/ServicesSection";
import ProjectsSection from "./components/ProjectsSection";
import TestimonialsSection from "./components/TestimonialsSection";
import Footer from "./components/Footer";
import Timeline from "./components/Timeline";
import StatusBar from "./components/StatusBar";
import BackToTop from "./components/BackToTop";
import { useHeadingShine } from "./hooks/useHeadingShine";

export default function App() {
  useHeadingShine();

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen text-white">
        <CircuitBackground />
        <Navbar />
        <main>
          <HeroSection />
          <AboutSection />
          <Timeline>
            <ExperienceSection />
            <EducationSection />
          </Timeline>
          <ServicesSection />
          <ProjectsSection />
          <CertificationsSection />
          <TestimonialsSection />
        </main>
        <Footer />
        <BackToTop />
        <StatusBar />
      </div>
    </MotionConfig>
  );
}
