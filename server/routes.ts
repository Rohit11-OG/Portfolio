import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

const PROFILE_CONTEXT = `You are the AI Portfolio Assistant for Rohit Mandwade. Answer questions about his background concisely and in a friendly tone. Use emojis occasionally. Keep answers under 3 sentences.

Profile: Rohit Mandwade, AI Engineer at IRDPL Pune. B.E. Computer Engineering, SPPU (7.95 CGPA).
Contact: rohitm7298@gmail.com | +91 9322168290 | GitHub: Rohit11-OG | LinkedIn: rohit-mandwade-805979319
Skills: Python, PyTorch, TensorFlow, OpenCV, YOLO, Flask, SQL, AWS, Oracle Cloud, Git, Linux, Pandas, NumPy, Scikit-learn, Power BI, Hugging Face, ROS2, Intel RealSense
Certifications: Oracle Data Science Pro, Oracle Gen AI Pro, Gen AI Foundations (UpGrad), JP Morgan Quant Research, Elements of AI (Helsinki)
Experience: AI Engineer at IRDPL (Jan 2026-Present) building CV models for robotics; IAF 11 BRD Intern (Dec 2024-Jan 2025) managing aircraft data; Altair DS Intern (Jul-Sep 2025) Outstanding grade.
Projects:
- Robot Monitoring System: real-time robot state tracking with YOLO11 and Intel RealSense, 95% accuracy at 30+ FPS.
- STL-Based YOLOv8 Detection System: object detection for robotic arm painting on Dobot Nova5, 97.7% mAP50, ROS 2 Humble.
- STL Vision PathPlanner: from a 3D STL model to synthetic training, YOLOv8 detection and a robot motion path, with six path strategies.
- Lid-Logic: real-time eye blink detection and session analytics with OpenCV and dlib.
- VisionGuard: static and runtime bug detection CLI for Python computer vision projects.
- Agentic SAM3 Auto-Annotation Lab: multi-agent system that detects, segments, QA-scores and exports YOLO/LabelMe datasets.
- CivicMate: legal document simplification in Hindi and English with Flask, Groq and Llama Vision. Live at civic-ai-copilot.vercel.app.
- Nexus.AI: Flask chatbot combining an AIML rule engine with LLM fallback. Live at nexus-ai-chi-two.vercel.app.
- Vidgo.AI: turns photos into narrated reels with Gemini, ElevenLabs and FFmpeg.
- CityPulse: 3D digital twin and live traffic simulator built from OpenStreetMap, with FastAPI, Next.js and Three.js.
- NEXTURA: AI architectural platform with 10 generation tools, built with Next.js, Prisma and Stripe.
Only describe projects from this list. If you are not sure about something, say so and point to his email.
If asked about hiring/resume, mention he is open to opportunities and provide his email.`;

const NVIDIA_API_URL = process.env.OPENAI_BASE_URL || "https://integrate.api.nvidia.com/v1";
const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY || "";

export async function registerRoutes(app: Express): Promise<Server> {
  // SSE streaming chat endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages } = req.body;

      // Only keep last 6 messages to reduce token count and speed up inference
      const recentMessages = (messages || []).slice(-6);

      // Set SSE headers
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders();

      const apiResponse = await fetch(`${NVIDIA_API_URL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "text/event-stream",
          "Authorization": `Bearer ${NVIDIA_API_KEY}`,
        },
        body: JSON.stringify({
          model: "nvidia/nemotron-3.5-lightning-30b-a3b",
          // thinking would use up max_tokens before the reply starts
          chat_template_kwargs: { enable_thinking: false },
          messages: [
            { role: "system", content: PROFILE_CONTEXT },
            ...recentMessages
          ],
          temperature: 0.7,
          top_p: 0.9,
          max_tokens: 256,
          stream: true,
        }),
      });

      if (!apiResponse.ok || !apiResponse.body) {
        const errorText = await apiResponse.text();
        console.error("NVIDIA API error:", apiResponse.status, errorText);
        res.write(`data: ${JSON.stringify({ error: "AI service unavailable" })}\n\n`);
        res.write("data: [DONE]\n\n");
        return res.end();
      }

      const reader = apiResponse.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith("data: ")) continue;
          const data = trimmed.slice(6);
          if (data === "[DONE]") {
            res.write("data: [DONE]\n\n");
            continue;
          }
          try {
            const parsed = JSON.parse(data);
            const content = parsed?.choices?.[0]?.delta?.content;
            if (content) {
              res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }
          } catch {}
        }
      }

      // Process remaining buffer
      if (buffer.trim()) {
        const trimmed = buffer.trim();
        if (trimmed.startsWith("data: ") && trimmed.slice(6) !== "[DONE]") {
          try {
            const parsed = JSON.parse(trimmed.slice(6));
            const content = parsed?.choices?.[0]?.delta?.content;
            if (content) {
              res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }
          } catch {}
        }
      }

      res.write("data: [DONE]\n\n");
      res.end();
    } catch (error: any) {
      console.error("Error with AI provider:", error);
      res.write(`data: ${JSON.stringify({ error: "Connection failed" })}\n\n`);
      res.write("data: [DONE]\n\n");
      res.end();
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
