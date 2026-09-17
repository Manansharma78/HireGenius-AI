import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes";
import resumeRoutes from "./routes/resume.routes";
import aiResumeRoutes from "./routes/aiResume.routes";
import atsRoutes from "./routes/ats.routes";
import uploadRoutes from "./routes/upload.routes";
import jobRoutes from "./routes/Job.routes";
import roadmapRoutes from "./routes/roadmap.routes";

const app = express();

// Middleware
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/ai/resume", aiResumeRoutes);
app.use("/api/ats", atsRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/roadmap", roadmapRoutes);

// Test Route
app.get("/", (req, res) => {
  res.send("🚀 HireGenius API is running...");
});

export default app;
