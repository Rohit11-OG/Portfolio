import assert from "node:assert/strict";
import { projects } from "../client/src/data/projects";
import { experiences } from "../client/src/data/experience";
import { certifications, education, publications } from "../client/src/data/education";
import { skillCategories } from "../client/src/data/skills";

const inGroup = (g: string) => projects.filter((p) => p.group === g).length;
assert.equal(projects.length, 14);
assert.deepEqual([inGroup("cv"), inGroup("genai"), inGroup("fullstack")], [5, 6, 3]);
assert.deepEqual(
  projects.filter((p) => p.featured).map((p) => p.title).sort(),
  ["Agentic SAM3 Auto-Annotation Lab", "CivicMate - AI Civic Assistant", "STL-Based YOLOv8 Detection System"],
);
assert.deepEqual([experiences.length, education.length, certifications.length, skillCategories.length], [4, 2, 7, 8]);
assert.equal(publications.length, 1);
// these facts must agree with the resume PDF
assert.match(education[0].achievement, /CGPA: 6\.73/);
assert.deepEqual(
  experiences.slice(0, 2).map((r) => [r.title, r.period]),
  [["AI Engineer", "July 2026 – Present"], ["AI Intern", "January 2026 – June 2026"]],
);
console.log("data ok");
