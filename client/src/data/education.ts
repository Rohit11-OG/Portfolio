export interface Degree {
  period: string;
  degree: string;
  institution: string;
  achievement: string;
  description: string;
  highlights: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  kind: "trophy" | "award";
}

export interface Publication {
  title: string;
  journal: string;
  date: string;
  description: string;
}

export const education: Degree[] = [
  {
    period: "2022 - 2026",
    degree: "Bachelor of Engineering in Computer Engineering",
    institution: "Savitribai Phule Pune University (SPPU)",
    achievement: "Final Year SGPA: 8.32 / 10.0 | CGPA: 6.73 / 10.0",
    description: "Deeply involved in AI/ML, Data Science, Computer Vision, and robotics subjects and projects.",
    highlights: ["Machine Learning", "Deep Learning", "Computer Vision", "Data Structures", "Database Systems", "AI & Neural Networks"]
  },
  {
    period: "2021 - 2022",
    degree: "HSC (Class 12)",
    institution: "H.P.T. ARTS & R.Y.K. SCIENCE COLLEGE, Nashik",
    achievement: "PCM Focus",
    description: "Strong foundation in Physics, Chemistry, and Mathematics with focus on analytical thinking.",
    highlights: ["Physics", "Chemistry", "Mathematics"]
  }
];

export const certifications: Certification[] = [
  {
    name: "Generative AI Foundations",
    issuer: "UpGrad",
    date: "January 2026",
    kind: "trophy"
  },
  {
    name: "Ultimate Job Ready Data Science Course",
    issuer: "Code With Harry",
    date: "December 2025",
    kind: "award"
  },
  {
    name: "JP Morgan Chase & Co. Quantitative Research",
    issuer: "Forage",
    date: "November 2025",
    kind: "award"
  },
  {
    name: "Oracle Certified: Data Science Professional",
    issuer: "Oracle University",
    date: "October 2025",
    kind: "trophy"
  },
  {
    name: "Oracle Certified: Generative AI Professional",
    issuer: "Oracle University",
    date: "September 2025",
    kind: "trophy"
  },
  {
    name: "GenAI Job Simulation",
    issuer: "Boston Consulting Group (Forage)",
    date: "August 2025",
    kind: "award"
  },
  {
    name: "Elements of AI",
    issuer: "University of Helsinki & MinnaLearn",
    date: "July 2025",
    kind: "award"
  }
];

export const publications: Publication[] = [
  {
    title: "PredictaHealth: Smart Disease Prediction and Medical Report Analysis",
    journal: "IJARSCT (peer-reviewed, ISSN 2581-9429), Volume 6, Issue 1",
    date: "April 2026",
    description: "Co-authored an AI healthcare platform delivering multilingual symptom-based disease prediction, hospital recommendation, and report history matching, with a review of ML/DL diagnostics across sixteen diseases."
  }
];
