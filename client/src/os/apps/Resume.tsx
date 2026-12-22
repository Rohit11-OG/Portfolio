import { Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { profile } from "@/data/profile";

export default function Resume() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex gap-2 border-b border-border p-3">
        <Button asChild>
          <a href={profile.resumeUrl} download>
            <Download /> Download
          </a>
        </Button>
        <Button asChild variant="secondary">
          <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink /> Open in new tab
          </a>
        </Button>
      </div>
      <object data={`${profile.resumeUrl}#view=FitH`} type="application/pdf" aria-label="Resume" className="min-h-0 w-full flex-1">
        <p className="p-6 text-muted-foreground">
          This browser can't show the PDF here.{" "}
          <a href={profile.resumeUrl} className="text-primary underline">
            Open the resume
          </a>
          .
        </p>
      </object>
    </div>
  );
}
