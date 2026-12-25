import { Button } from "@/components/ui/button";
import type { AppProps } from "../types";

export default function Welcome({ open }: AppProps) {
  return (
    <div className="flex min-h-full flex-col justify-center os-welcome gap-9 px-9 py-6">
      <div>
        <h3 className="os-hello pb-1 text-6xl font-bold tracking-tight">Hi, I'm Rohit.</h3>
        <p className="mt-3 text-2xl text-muted-foreground">AI Engineer: vision, GenAI and agents</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button size="lg" className="min-h-12 text-lg font-semibold" onClick={() => open({ app: "resume" })}>
          Open resume
        </Button>
        <Button size="lg" variant="secondary" className="min-h-12 text-lg font-semibold" onClick={() => open({ app: "projects" })}>
          Show projects
        </Button>
      </div>
    </div>
  );
}
