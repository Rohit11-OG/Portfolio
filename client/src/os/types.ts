import type { ProjectGroup } from "@/data/projects";

export type AppId =
  | "welcome" | "about" | "projects" | "resume" | "experience" | "education" | "skills" | "assistant" | "contact";

export interface OpenRequest {
  app: AppId;
  group?: ProjectGroup;
}

export interface AppProps {
  /** Project group named by the latest request, if any. */
  group?: ProjectGroup;
  /** Goes up with every request, so asking for the same group again is noticed. */
  asked: number;
  open(request: OpenRequest): void;
}
