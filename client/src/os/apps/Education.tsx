import { Award, Trophy } from "lucide-react";
import { certifications, education, publications } from "@/data/education";
import Chips from "./Chips";

const certIcons = { trophy: Trophy, award: Award };

export default function Education() {
  return (
    <div className="space-y-8 p-6">
      <section className="space-y-4">
        {education.map((degree, i) => (
          <article key={degree.degree} className="os-card os-rise space-y-3 p-5" style={{ "--i": i } as React.CSSProperties}>
            <header>
              <p className="text-sm font-medium text-accent">{degree.period}</p>
              <h3 className="text-xl font-bold">{degree.degree}</h3>
              <p className="font-medium text-primary">{degree.institution}</p>
            </header>
            <p className="font-semibold">{degree.achievement}</p>
            <p className="leading-relaxed text-muted-foreground">{degree.description}</p>
            <Chips items={degree.highlights} />
          </article>
        ))}
      </section>
      <section className="space-y-4">
        <h3 className="text-xl font-bold">Certifications & Achievements</h3>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
          {certifications.map((cert, i) => {
            const Icon = certIcons[cert.kind];
            return (
              <li key={cert.name} className="os-card os-rise flex gap-3 p-4" style={{ "--i": i + 2 } as React.CSSProperties}>
                <Icon aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
                <div>
                  <h4 className="font-semibold">{cert.name}</h4>
                  <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                  <p className="text-sm text-accent">{cert.date}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="space-y-4">
        <h3 className="text-xl font-bold">Research Publication</h3>
        {publications.map((paper) => (
          <article key={paper.title} className="os-card space-y-2 p-5">
            <p className="text-sm font-medium text-accent">{paper.date}</p>
            <h4 className="font-semibold">{paper.title}</h4>
            <p className="text-sm font-medium text-primary">{paper.journal}</p>
            <p className="leading-relaxed text-muted-foreground">{paper.description}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
