import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";

import authRoutes from "./routes/auth.routes";
import resumeRoutes from "./routes/resume.routes";
import aiResumeRoutes from "./routes/aiResume.routes";
import atsRoutes from "./routes/ats.routes";
import uploadRoutes from "./routes/upload.routes";
import jobRoutes from "./routes/Job.routes";
import roadmapRoutes from "./routes/roadmap.routes";

import recruiterAuthRoutes from "./routes/recruiterAuth.routes";
import recruiterJobRoutes from "./routes/recruiterJob.routes";
import applicationRoutes from "./routes/application.routes";
import recruiterApplicationRoutes from "./routes/recruiterApplication.routes";
import recruiterInterviewRoutes from "./routes/recruiterInterview.routes";
import notificationRoutes from "./routes/notification.routes";

const app = express();

// 1. Global middleware MUST come before API routes
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 2. Student API routes
app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/ai/resume", aiResumeRoutes);
app.use("/api/ats", atsRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/roadmap", roadmapRoutes);
app.use("/api/notifications", notificationRoutes);
const uploadsDirectory = path.resolve(process.cwd(), "uploads");

app.use(
  "/uploads",
  express.static(uploadsDirectory, {
    fallthrough: false,
    index: false,
  }),
);
// 3. Recruiter API routes
app.use("/api/recruiter/auth", recruiterAuthRoutes);
app.use("/api/recruiter/jobs", recruiterJobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/recruiter/applications", recruiterApplicationRoutes);
app.use("/api/recruiter/interviews", recruiterInterviewRoutes);
// 4. Test route
app.get("/", (_req, res) => {
  res.send("🚀 HireGenius API is running...");
});

export default app;
