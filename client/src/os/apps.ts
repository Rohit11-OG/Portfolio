import type { ComponentType } from "react";
import {
  Bot, BrainCircuit, Briefcase, FileText, FolderGit2, GraduationCap, Mail, Sparkles, UserRound, type LucideIcon,
} from "lucide-react";
import About from "./apps/About";
import Assistant from "./apps/Assistant";
import Contact from "./apps/Contact";
import Education from "./apps/Education";
import Experience from "./apps/Experience";
import Projects from "./apps/Projects";
import Resume from "./apps/Resume";
import Skills from "./apps/Skills";
import Welcome from "./apps/Welcome";
import type { AppId, AppProps } from "./types";

export interface App {
  title: string;
  icon: LucideIcon;
  /** Tile color as "r g b". The first five match the screen in the rendered room (room-src/tex.py). */
  color: string;
  w: number;
  h: number;
  Component: ComponentType<AppProps>;
}

export const APPS: Record<AppId, App> = {
  projects: { title: "Projects", icon: FolderGit2, color: "139 92 246", w: 1000, h: 660, Component: Projects },
  resume: { title: "Resume", icon: FileText, color: "34 190 220", w: 860, h: 720, Component: Resume },
  experience: { title: "Experience", icon: Briefcase, color: "240 160 40", w: 820, h: 660, Component: Experience },
  skills: { title: "Skills", icon: BrainCircuit, color: "52 200 150", w: 800, h: 480, Component: Skills },
  assistant: { title: "Assistant", icon: Bot, color: "240 110 175", w: 460, h: 620, Component: Assistant },
  about: { title: "About", icon: UserRound, color: "88 130 246", w: 760, h: 640, Component: About },
  education: { title: "Education", icon: GraduationCap, color: "132 184 62", w: 840, h: 660, Component: Education },
  contact: { title: "Contact", icon: Mail, color: "240 84 100", w: 820, h: 680, Component: Contact },
  welcome: { title: "Welcome to RohitOS", icon: Sparkles, color: "139 92 246", w: 780, h: 430, Component: Welcome },
};
