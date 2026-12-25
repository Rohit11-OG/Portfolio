import { useEffect, useState } from "react";
import { ExternalLink, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GROUP_LABELS, projects, type ProjectGroup } from "@/data/projects";
import type { AppProps } from "../types";
import Chips from "./Chips";

type Tab = ProjectGroup | "all";

export default function Projects({ group, asked }: AppProps) {
  const [tab, setTab] = useState<Tab>(group ?? "all");
  const [picked, setPicked] = useState("");
  useEffect(() => {
    if (group) setTab(group);
  }, [group, asked]);

  const list = projects.filter((p) => tab === "all" || p.group === tab);
  const project = list.find((p) => p.title === picked) ?? list[0];

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)} className="flex h-full flex-col">
      <div className="border-b border-border p-3">
        <TabsList className="h-auto flex-wrap justify-start">
          <TabsTrigger value="all">All</TabsTrigger>
          {Object.entries(GROUP_LABELS).map(([id, label]) => (
            <TabsTrigger key={id} value={id}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent value={tab} className="os-split mt-0" tabIndex={-1}>
        <ul className="space-y-1 border-border p-3">
          {list.map((p, i) => (
            <li key={p.title} className="os-rise" style={{ "--i": i } as React.CSSProperties}>
              <button type="button" className="os-item" aria-current={p === project} onClick={() => setPicked(p.title)}>
                <span className="block text-sm font-semibold">{p.title}</span>
                <span className="block text-xs text-muted-foreground">{p.category}</span>
              </button>
            </li>
          ))}
        </ul>
        <article key={project.title} tabIndex={0} aria-label={project.title} className="os-rise space-y-5 p-6">
          <header>
            <p className="text-sm font-medium text-accent">{project.category}</p>
            <h3 className="text-2xl font-bold">{project.title}</h3>
          </header>
          <p className="leading-relaxed text-muted-foreground">{project.description}</p>
          <div className="flex gap-2">
            {project.githubUrl && (
              <Button asChild variant="secondary">
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                  <Github /> Code
                </a>
              </Button>
            )}
            {project.liveUrl && (
              <Button asChild>
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink /> Live
                </a>
              </Button>
            )}
          </div>
          <section className="space-y-2">
            <h4 className="font-semibold">Key Features:</h4>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-primary">
              {project.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </section>
          <section className="space-y-2">
            <h4 className="font-semibold">Technologies Used:</h4>
            <Chips items={project.technologies} />
          </section>
        </article>
      </TabsContent>
    </Tabs>
  );
}
