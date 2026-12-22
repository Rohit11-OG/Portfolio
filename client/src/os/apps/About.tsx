import { profile } from "@/data/profile";
import Chips from "./Chips";

export default function About() {
  return (
    <div className="space-y-6 p-6">
      <header>
        <h3 className="text-3xl font-bold">{profile.name}</h3>
        <p className="text-lg font-medium text-primary">{profile.role}</p>
      </header>
      <p className="text-lg leading-relaxed">{profile.summary}</p>
      {profile.about.map((paragraph) => (
        <p key={paragraph} className="leading-relaxed text-muted-foreground">
          {paragraph}
        </p>
      ))}
      <section className="space-y-3">
        <h4 className="font-semibold">Core Technologies</h4>
        <Chips items={profile.tools} />
      </section>
    </div>
  );
}
