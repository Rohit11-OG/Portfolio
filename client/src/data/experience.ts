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
    period: "July 2026 – Present",
    title: "AI Engineer",
    organization: "Intuitive Research and Development Pvt Ltd (IRDPL)",
    location: "Pune, India",
    description: "Building computer vision, vision-language and agentic AI systems for industrial robotics, from data pipeline to production deployment.",
    achievements: [
      "Engineered an agentic auto-annotation platform (SAM 3, Hugging Face, multi-agent QA) that labels datasets end-to-end with automated scoring, retry, and escalation, exporting YOLO and LabelMe formats",
      "Developed Posture Live (YOLO11-pose, PyTorch, CUDA), a real-time ergonomic risk assessment system computing live REBA, RULA, and NIOSH scores from webcam feeds with automated session reporting",
      "Built an automated paint defect inspection pipeline (EfficientAD, YOLO26, OpenCV) pairing unsupervised anomaly detection with a five-class defect classifier trained on 5,700+ labeled crops",
      "Developed a vision-language QC pipeline (Qwen2.5-VL, CLIP, FastAPI, RealSense) using retrieval-augmented gating to localize industrial defects, served through a live inspection dashboard",
      "Delivered a real-time robot monitoring system (YOLO11, OpenCV, Intel RealSense) classifying machine states at 30+ FPS with ArUco tracking, threshold alerts, and movement analytics logging",
      "Built an STL-based detection pipeline (YOLOv8, ROS2 Humble) achieving 97.7% mAP50 on synthetic training data auto-generated from CAD models, eliminating manual annotation entirely",
      "Designed a vision path-planning module generating six toolpath strategies for Dobot Nova 5 robotic arm painting workflows, published over custom ROS2 messages with auto-reconnect and hot reload",
      "Designed and shipped the company website end-to-end, delivering a responsive, SEO-optimized static build with complete deployment and handover documentation"
    ],
    technologies: ["Python", "PyTorch", "SAM 3", "YOLO11", "YOLO26", "EfficientAD", "Qwen2.5-VL", "CLIP", "OpenCV", "FastAPI", "CUDA", "ROS2", "Intel RealSense"]
  },
  {
    period: "January 2026 – June 2026",
    title: "AI Intern",
    organization: "Intuitive Research and Development Pvt Ltd (IRDPL)",
    location: "Pune, India",
    description: "Built pose estimation, vision integration and automation tools for robotic painting and inspection.",
    achievements: [
      "Built a real-time 6DoF pose estimation system (MegaPose, Ultralytics, RealSense) localizing objects from CAD/STL references with 3D wireframe overlay and segmentation-based dimensioning",
      "Developed a multi-stream vision integration platform (PyQt6, YOLO, MegaPose, RealSense) publishing live pose and spray data over ROS2, with dynamic STL model switching, depth-based target selection, and automatic camera discovery with mock-source fallback",
      "Implemented an NLP spray-parameter engine extracting coating specifications from PDF datasheets to derive wet film thickness, line spacing, and stroke speed as machine-readable robot configuration",
      "Engineered a face attendance system (SCRFD, AdaFace, SQLite, Kotlin) with a detect-align-embed-match pipeline, liveness verification, and automated check-in/check-out logging via an Android client",
      "Built a WFT gauge vision estimator (OpenCV) reading wet-film-thickness gauges through color-agnostic dot detection, mapping results to calibrated micron values across four gauge scales",
      "Developed a point-cloud merge utility aligning multiple 3D scans across X/Y/Z orientation, and ran reinforcement learning experiments in PyTorch for robotic decision-making"
    ],
    technologies: ["Python", "PyTorch", "MegaPose", "Ultralytics", "OpenCV", "SCRFD", "AdaFace", "PyQt6", "ROS2", "Intel RealSense", "SQLite", "Kotlin"]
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
