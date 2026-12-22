export interface Role {
  period: string;
  title: string;
  organization: string;
  location: string;
  description: string;
  achievements: string[];
  technologies: string[];
}

export const experiences: Role[] = [
  {
    period: "January 2026 – Present",
    title: "AI Engineer",
    organization: "Intuitive Research and Development Pvt Ltd (IRDPL)",
    location: "Pune, India",
    description: "Building and optimizing ML algorithms and computer vision models for production robotic systems.",
    achievements: [
      "Building and optimizing ML algorithms and computer vision models for production systems",
      "Developing deep learning solutions using PyTorch and TensorFlow for automation applications",
      "Implementing Reinforcement Learning algorithms for intelligent decision-making systems",
      "Managing end-to-end Computer Vision projects from data preprocessing to model deployment",
      "Developing real-time object detection solutions (YOLO11/YOLOv8) for industrial automation",
      "Working with advanced neural networks and vision architectures for real-world AI challenges"
    ],
    technologies: ["Python", "PyTorch", "TensorFlow", "OpenCV", "YOLO11", "YOLOv8", "Computer Vision", "Deep Learning", "Reinforcement Learning", "Robotics"]
  },
  {
    period: "December 2024 – January 2025",
    title: "Intern at Indian Air Force – 11 BRD",
    organization: "Indian Air Force",
    location: "Nashik, India",
    description: "Gained practical experience in managing and integrating aircraft parts data, streamlining inventory tracking, and supporting aviation maintenance operations.",
    achievements: [
      "Gained practical experience in managing and integrating aircraft parts data, streamlining inventory tracking",
      "Supported aviation maintenance operations through optimized data handling",
      "Automated and improved data analysis and reporting using Excel, including advanced coding and formula development",
      "Hands-on exposure to aircraft aggregates, and applied programming logic for real-world problem-solving in defense engineering contexts"
    ],
    technologies: ["Excel", "Python", "Data Analysis", "Data Handling", "Aviation Systems"]
  },
  {
    period: "July – September 2025",
    title: "Data Science Master Virtual Internship",
    organization: "Altair Engineering Inc.",
    location: "Remote",
    description: "Completed a 10-week virtual internship focused on mastering key data science concepts and practices, promoting nation-building through skill development.",
    achievements: [
      "Completed a 10-week virtual internship with Outstanding grade (O: 90-100%)",
      "Applied data preprocessing, analysis, and model-building techniques using Python and industry-standard tools",
      "Gained practical experience with real-world datasets using Pandas, NumPy, and scikit-learn",
      "Implemented data wrangling, feature engineering, and machine learning algorithms"
    ],
    technologies: ["Python", "Pandas", "NumPy", "Scikit-learn", "Data Science", "Machine Learning"]
  }
];
