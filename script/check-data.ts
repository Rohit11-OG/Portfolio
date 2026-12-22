import assert from "node:assert/strict";
import { projects } from "../client/src/data/projects";
import { experiences } from "../client/src/data/experience";
import { certifications, education } from "../client/src/data/education";
import { skillCategories } from "../client/src/data/skills";

const inGroup = (g: string) => projects.filter((p) => p.group === g).length;
assert.equal(projects.length, 11);
assert.deepEqual([inGroup("cv"), inGroup("genai"), inGroup("fullstack")], [5, 4, 2]);
assert.deepEqual(
  projects.filter((p) => p.featured).map((p) => p.title).sort(),
  ["Agentic SAM3 Auto-Annotation Lab", "CivicMate - AI Civic Assistant", "STL-Based YOLOv8 Detection System"],
);
assert.deepEqual([experiences.length, education.length, certifications.length, skillCategories.length], [3, 2, 6, 4]);
console.log("data ok");
