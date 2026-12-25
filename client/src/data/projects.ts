export type ProjectGroup = "cv" | "genai" | "fullstack";

export const GROUP_LABELS: Record<ProjectGroup, string> = {
  cv: "Computer Vision",
  genai: "GenAI and Agents",
  fullstack: "Full-Stack / 3D",
};

export interface Project {
  title: string;
  description: string;
  technologies: string[];
  category: string;
  group: ProjectGroup;
  /** Left out when the code is not public. */
  githubUrl?: string;
  liveUrl?: string;
  features: string[];
  featured?: true;
}

export const projects: Project[] = [
  {
    title: "Learn-Agent - Autonomous Research Agent",
    group: "genai",
    description: "LangGraph research agent that plans, selects among seven tools, reads sources, and reviews its own answers through a reflection loop before producing structured, citation-backed reports.",
    technologies: ["Python", "LangGraph", "LangChain", "NVIDIA NIM", "RAG", "Gradio"],
    category: "AI / Agents",
    githubUrl: "https://github.com/Rohit11-OG/learn-agent",
    features: [
      "Autonomous multi-step research with seven tools",
      "Semantic retrieval over a local knowledge base",
      "Self-correction through a reflection loop",
      "Structured reports with source-attributed output"
    ]
  },
  {
    title: "LoRA Fine-Tuning Pipeline - Automated Code Review",
    group: "genai",
    description: "Reproducible QLoRA fine-tuning pipeline adapting an open-weight LLM to generate actionable code review comments, with dataset preparation, adapter training, benchmark evaluation, and A/B inference serving.",
    technologies: ["Python", "PyTorch", "PEFT", "QLoRA", "Hugging Face Transformers", "MLflow", "FastAPI", "Docker"],
    category: "LLM Fine-Tuning / MLOps",
    features: [
      "End-to-end training-to-deployment workflow",
      "Dataset preparation and QLoRA adapter training",
      "Measurable baseline-versus-tuned comparison",
      "Containerized A/B serving endpoint"
    ]
  },
  {
    title: "3D Gaussian Splatting Pipeline - Scene Reconstruction",
    group: "fullstack",
    description: "End-to-end photogrammetry pipeline reconstructing photorealistic 3D scenes from handheld photo captures, combining COLMAP structure-from-motion with Gaussian splat training and a browser-based viewer.",
    technologies: ["Python", "PyTorch", "CUDA", "gsplat", "COLMAP", "WebGL"],
    category: "3D Reconstruction",
    features: [
      "Full capture-to-render workflow from handheld photos",
      "COLMAP structure-from-motion plus Gaussian splat training",
      "Tuned for 6 GB consumer GPUs",
      "Suspend-and-resume training for long optimization runs"
    ]
  },
  {
    title: "Robot Monitoring System",
    group: "cv",
    description: "AI-powered real-time robot monitoring using YOLO11 motion tracking with Intel RealSense 3D depth perception. Classifies robot states at 95% accuracy and 30+ FPS for industrial robotics.",
    technologies: ["Python", "YOLO11", "OpenCV", "Intel RealSense", "ArUco"],
    category: "Computer Vision / Robotics",
    githubUrl: "https://github.com/Rohit11-OG/Robot-Monetoring-System",
    features: [
      "Real-time robot state classification: MOVING, STATIONARY, ROBOT LOST",
      "Intel RealSense 3D depth perception with ArUco marker detection",
      "95% accuracy at 30+ FPS for industrial robotics applications",
      "Intelligent alerts plus CSV logging for movement analytics"
    ]
  },
  {
    title: "CityPulse - Digital Twin",
    group: "fullstack",
    description: "3D digital twin and live traffic simulator of a real city area built from OpenStreetMap data. FastAPI backend runs 10 Hz traffic physics streamed over Socket.IO to a Next.js + Three.js clay-render 3D frontend.",
    technologies: ["Python", "FastAPI", "Socket.IO", "Next.js", "Three.js"],
    category: "Simulation / 3D / Full-Stack",
    githubUrl: "https://github.com/Rohit11-OG/CityPulse---Digital-Twin",
    features: [
      "10 Hz traffic physics: A* routing, car-following, traffic-light FSMs",
      "Auto-downloads roads, buildings, parks from OpenStreetMap Overpass API",
      "Real-time CO2 and fuel metrics with live vehicle streaming via Socket.IO",
      "Optional real congestion (TomTom) and weather (OpenWeatherMap) integration"
    ]
  },
  {
    title: "Agentic SAM3 Auto-Annotation Lab",
    group: "genai",
    featured: true,
    description: "Multi-agent auto-annotation system powered by SAM 3. Drop a folder, agents detect, segment, QA-score, retry, and export YOLO/LabelMe-ready datasets — zero clicks. Includes LabelMe-style GUI editor.",
    technologies: ["Python", "SAM 3", "Hugging Face", "CUDA", "Tkinter"],
    category: "AI / Agents / Computer Vision",
    githubUrl: "https://github.com/Rohit11-OG/Agentic-SAM3-Auto-Annotation-Lab",
    features: [
      "Multi-agent pipeline: SAM3Agent, CurationAgent, Coordinator with QA retry loop",
      "Real SAM 3 (facebook/sam3) segmentation local + offline, fp16 on 6 GB VRAM",
      "YOLO bbox + YOLO-seg polygon export, LabelMe JSON read/write",
      "Built-in GUI with polygon/bbox editing, hotkeys, dark mode — 48 tests passing"
    ]
  },
  {
    title: "NEXTURA - AI Architectural Platform",
    group: "fullstack",
    description: "AI architectural intelligence platform with 10 generation tools for photoreal rendering workflows. Next.js 16 + React 19 frontend, Prisma persistence, Stripe billing, optional GPU FastAPI inference.",
    technologies: ["Next.js", "React 19", "Prisma", "FastAPI", "Stripe"],
    category: "GenAI / Full-Stack / SaaS",
    githubUrl: "https://github.com/Rohit11-OG/NEXTURA-AI-Architectural-Intelligence-Platform",
    features: [
      "10 architecture tools: Elevation, Interior, Sketch, Texture, Upscale, more",
      "Next.js App Router APIs for auth, generation, credits, and billing",
      "Prisma data layer: SQLite local, PostgreSQL-ready migration path",
      "GPU FastAPI inference with safetensors, Docker stack, CI checks"
    ]
  },
  {
    title: "CivicMate - AI Civic Assistant",
    group: "genai",
    featured: true,
    description: "Flask backend with Groq + Llama Vision for legal document simplification. Multi-modal AI, Hindi/English support, privacy-first with zero data storage.",
    technologies: ["Python", "Flask", "Groq API", "Llama 4 Scout Vision", "NLP"],
    category: "AI / NLP / Legal Tech",
    githubUrl: "https://github.com/Rohit11-OG/Civic-AI-Copilot",
    liveUrl: "https://civic-ai-copilot.vercel.app/",
    features: [
      "Legal Document Analyzer with Llama 4 Scout 17B Vision (Hindi/English PDFs + images)",
      "3-tier risk classification (HIGH/MEDIUM/LOW) for legal severity",
      "Auto-generated reply drafts and RTI application templates",
      "Sustainability module with carbon footprint calculator"
    ]
  },
  {
    title: "STL-Based YOLOv8 Detection System",
    group: "cv",
    featured: true,
    description: "YOLOv8 object detection for robotic arm painting on Dobot Nova5. 97.7% mAP50, 100% precision, 97.8% recall with full ROS 2 Humble integration.",
    technologies: ["Python", "YOLOv8", "ROS 2", "Intel RealSense D435i", "PyTorch"],
    category: "Computer Vision / Robotics",
    githubUrl: "https://github.com/Rohit11-OG/Object-Detection-Using-STL-FIle",
    features: [
      "97.7% mAP50 / 100% precision / 97.8% recall at 30+ FPS real-time",
      "Synthetic training pipeline from STL/OBJ 3D models + real camera data",
      "ROS 2 Humble package with custom messages for detection publishing",
      "Industrial features: auto-reconnect, hot reload, graceful shutdown"
    ]
  },
  {
    title: "STL Vision PathPlanner",
    group: "cv",
    description: "End-to-end pipeline: 3D STL model → synthetic training → YOLOv8 detection → robot motion path. Six path strategies for inspection, painting, polishing, pick-and-place.",
    technologies: ["Python", "YOLOv8", "OpenCV", "ROS 2", "Open3D"],
    category: "Computer Vision / Robotics",
    githubUrl: "https://github.com/Rohit11-OG/STL-Vision-Pathplanner",
    features: [
      "Zero manual labeling — auto-generates 500+ synthetic images from STL",
      "6 path strategies: Contour, Spiral, Zigzag, Surface, Grid, Approach",
      "Real-time visualization with depth-aware path planning",
      "ROS 2-ready output for direct robotic arm execution"
    ]
  },
  {
    title: "Vidgo.AI - AI Reel Generator",
    group: "genai",
    description: "Upload photos, get AI-narrated reels. Gemini writes scripts, ElevenLabs synthesizes voice, FFmpeg renders cinematic transitions and Ken Burns effects.",
    technologies: ["Python", "Flask", "Gemini AI", "ElevenLabs", "FFmpeg"],
    category: "AI / Multimedia",
    githubUrl: "https://github.com/Rohit11-OG/Vidgo.AI",
    features: [
      "Gemini AI auto-writes narration scripts from uploaded photos",
      "12 free voices + ElevenLabs premium voice synthesis",
      "13 cinematic transitions and Ken Burns effects via FFmpeg",
      "Background music mixing and end-to-end automated rendering"
    ]
  },
  {
    title: "Nexus.AI - Hybrid Chatbot Engine",
    group: "genai",
    description: "Flask chatbot fusing deterministic AIML rule engine with LLM fallback. Mini-games, analytics dashboard, session memory, and web UI in one architecture.",
    technologies: ["Python", "Flask", "AIML", "LLM Fallback", "REST API"],
    category: "AI / NLP",
    githubUrl: "https://github.com/Rohit11-OG/Nexus.AI",
    liveUrl: "https://nexus-ai-chi-two.vercel.app/",
    features: [
      "Classic AIML rule engine + generative LLM fallback in single pipeline",
      "Wide topic spread: greetings, jokes, science, riddles, emotions, philosophy",
      "Built-in analytics dashboard for usage visibility",
      "Centralized config loading and Flask REST endpoints"
    ]
  },
  {
    title: "VisionGuard - CV Bug Detection Agent",
    group: "cv",
    description: "Static + runtime bug detection CLI tuned for Python computer vision projects. Targets YOLO, Intel RealSense, MegaPose, OpenCV, PyTorch, and PyQt5 codebases.",
    technologies: ["Python", "Static Analysis", "libcst", "ruff", "OpenTelemetry"],
    category: "Developer Tools / CV",
    githubUrl: "https://github.com/Rohit11-OG/VisionGuard",
    features: [
      "One-line install on Windows/Linux/macOS via PowerShell or curl",
      "Watch mode auto-scans on every file save",
      "CV-aware checks for YOLO, RealSense, MegaPose, OpenCV, PyTorch, PyQt5",
      "Numbered markdown reports written to .agent/reports/"
    ]
  },
  {
    title: "Lid-Logic - Eye Blink Detection",
    group: "cv",
    description: "Real-time eye blink detection and session analytics using OpenCV + dlib facial landmarks. Modular Python package with CLI, configurable thresholds, unit tests.",
    technologies: ["Python", "OpenCV", "dlib", "pyproject.toml", "pytest"],
    category: "Computer Vision / Safety",
    githubUrl: "https://github.com/Rohit11-OG/Lid-Logic",
    features: [
      "68-point facial landmark detection with Eye Aspect Ratio (EAR) computation",
      "Configurable CLI: camera index, EAR threshold, frame width, output dir",
      "Per-blink CSV logging plus session summary writer",
      "Modular package with unit-tested BlinkTracker core logic"
    ]
  },
];
