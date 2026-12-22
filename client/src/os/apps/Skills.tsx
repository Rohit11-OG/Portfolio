import { skillCategories } from "@/data/skills";
import Chips from "./Chips";

export default function Skills() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4 p-6">
      {skillCategories.map(({ title, skills }, i) => (
        <section key={title} className="os-card os-rise space-y-4 p-5" style={{ "--i": i } as React.CSSProperties}>
          <h3 className="text-lg font-bold text-primary">{title}</h3>
          <Chips items={skills} />
        </section>
      ))}
    </div>
  );
}
