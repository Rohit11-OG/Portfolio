import { experiences } from "@/data/experience";
import Chips from "./Chips";

export default function Experience() {
  return (
    <ol className="m-6 ml-8 space-y-10 border-l-2 border-primary/40 pl-7">
      {experiences.map((role, i) => (
        <li key={role.period} className="os-rise relative space-y-4" style={{ "--i": i } as React.CSSProperties}>
          <span aria-hidden="true" className="absolute -left-[37px] top-1.5 h-4 w-4 rounded-full bg-primary shadow-[0_0_16px_hsl(var(--primary))]" />
          <header>
            <p className="text-sm font-medium text-accent">{role.period}</p>
            <h3 className="text-xl font-bold">{role.title}</h3>
            <p className="font-medium text-primary">{role.organization}</p>
            {role.location && <p className="text-sm text-muted-foreground">{role.location}</p>}
          </header>
          <p className="leading-relaxed text-muted-foreground">{role.description}</p>
          <section className="space-y-2">
            <h4 className="font-semibold">Key Achievements:</h4>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-primary">
              {role.achievements.map((achievement) => (
                <li key={achievement}>{achievement}</li>
              ))}
            </ul>
          </section>
          <section className="space-y-2">
            <h4 className="font-semibold">Technologies Used:</h4>
            <Chips items={role.technologies} />
          </section>
        </li>
      ))}
    </ol>
  );
}
