import type { ProjectGroup } from "@/data/projects";

export type AppId =
  | "welcome" | "about" | "projects" | "resume" | "experience"
  | "education" | "skills" | "assistant" | "contact";

export interface OpenRequest {
  app: AppId;
  /** Projects only: the tab to start on. */
  group?: ProjectGroup;
}
