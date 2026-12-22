import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import EducationSection from "@/components/EducationSection";
import ExperienceSection from "@/components/ExperienceSection";
import SkillsSection from "@/components/SkillsSection";
import ProjectsSection from "@/components/ProjectsSection";
import ContactSection from "@/components/ContactSection";
import CursorGlow from "@/components/CursorGlow";
import IntroSplash from "@/components/IntroSplash";
import FloatingElements from "@/components/FloatingElements";
import ChatBot from "@/components/ChatBot";

export default function Classic() {
  return (
    <div className="min-h-screen">
      <FloatingElements />
      <IntroSplash />
      <CursorGlow />
      <Navigation />
      <main>
        <HeroSection />
        <AboutSection />
        <EducationSection />
        <ExperienceSection />
        <SkillsSection />
        <ProjectsSection />
        <ContactSection />
      </main>
      <footer className="bg-muted/50 border-t border-border py-8 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-muted-foreground">
            © 2026 Rohit Mandwade. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Passionate about data science, AI, and building impactful solutions.
          </p>
        </div>
      </footer>
      <ChatBot />
    </div>
  );
}
