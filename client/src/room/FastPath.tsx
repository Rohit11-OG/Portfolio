import { useState } from "react";
import { Link } from "wouter";
import { Download, ExternalLink, Github, Linkedin, Mail } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";

/** For visitors short on time. Plain HTML in the main bundle, so it works before the room has loaded. */
export default function FastPath({ onUse }: { onUse(): void }) {
  const [open, setOpen] = useState(false);
  const show = (next: boolean) => {
    setOpen(next);
    if (next) onUse();
  };
  const link = "inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-muted";

  return (
    <>
      {!open && (
        // above the intro splash (10001), so nobody has to wait for it
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[10002] flex items-end justify-between gap-3 p-6">
          <button
            type="button"
            onClick={() => show(true)}
            className="pointer-events-auto rounded-lg bg-[#f3e9d6] px-5 py-3 text-sm font-semibold text-[#221a12] shadow-lg transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            data-testid="button-in-a-hurry"
          >
            In a hurry? Resume + top work
          </button>
          <Link
            href="/classic"
            onClick={onUse}
            className="pointer-events-auto rounded-lg border border-white/40 bg-black/60 px-5 py-3 text-sm font-medium text-white backdrop-blur transition hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            data-testid="link-skip"
          >
            Skip to portfolio ›
          </Link>
        </div>
      )}
      <Dialog open={open} onOpenChange={show}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {profile.name}, {profile.role}
            </DialogTitle>
            <DialogDescription className="text-base">{profile.summary}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap gap-2">
            <a href={profile.resumeUrl} download className={`${link} border-transparent bg-primary font-semibold text-[#221a12] hover:bg-primary/90`}>
              <Download className="h-4 w-4" /> Resume
            </a>
            <a href={`mailto:${profile.email}`} className={link}>
              <Mail className="h-4 w-4" /> {profile.email}
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={link}>
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
          </div>
          <h3 className="font-semibold">Top projects</h3>
          <ul className="space-y-4">
            {projects.filter((p) => p.featured).map((p) => (
              <li key={p.title}>
                <p className="font-medium">{p.title}</p>
                <p className="text-sm text-muted-foreground">{p.description}</p>
                <p className="mt-1 flex gap-4 text-sm text-primary">
                  <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">
                    <Github className="h-3.5 w-3.5" /> Code
                  </a>
                  {p.liveUrl && (
                    <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">
                      <ExternalLink className="h-3.5 w-3.5" /> Live
                    </a>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}
