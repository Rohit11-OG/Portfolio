import { Button } from "@/components/ui/button";
import type { AppProps } from "../types";

export default function Welcome({ open }: AppProps) {
  return (
    <div className="flex min-h-full flex-col justify-center gap-8 px-10 py-6">
      <div>
        <h3 className="os-hello pb-1 text-5xl font-bold tracking-tight">Hi, I'm Rohit.</h3>
        <p className="mt-3 text-xl text-muted-foreground">AI Engineer: vision, GenAI and agents</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button size="lg" className="text-base font-semibold" onClick={() => open({ app: "resume" })}>
          Open resume
        </Button>
        <Button size="lg" variant="secondary" className="text-base font-semibold" onClick={() => open({ app: "projects" })}>
          Show projects
        </Button>
      </div>
    </div>
  );
}
