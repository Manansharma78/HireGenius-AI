import { Request, Response } from "express";
import { generateRoadmap } from "../services/roadmap.service";

export const generateAIRoadmap = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { mode, career, jobDescription } = req.body;

    // ============================================================
    // VALIDATE MODE
    // ============================================================

    if (!mode || !["career", "job"].includes(mode)) {
      res.status(400).json({
        success: false,
        message: "Invalid roadmap mode. Use 'career' or 'job'.",
      });
      return;
    }

    // ============================================================
    // CAREER MODE VALIDATION
    // ============================================================

    if (mode === "career") {
      if (!career || typeof career !== "string" || !career.trim()) {
        res.status(400).json({
          success: false,
          message: "Career is required",
        });
        return;
      }
    }

    // ============================================================
    // JOB MODE VALIDATION
    // ============================================================

    if (mode === "job") {
      if (
        !jobDescription ||
        typeof jobDescription !== "string" ||
        !jobDescription.trim()
      ) {
        res.status(400).json({
          success: false,
          message: "Job description is required",
        });
        return;
      }
    }

    // ============================================================
    // LOG REQUEST
    // ============================================================

    console.log("🗺️ Roadmap request:", {
      mode,
      career: career || null,
      hasJobDescription: Boolean(jobDescription),
    });

    // ============================================================
    // GENERATE ROADMAP
    // ============================================================

    console.log("🤖 Generating AI roadmap...");

    const roadmap = await generateRoadmap({
      mode,
      career: career?.trim(),
      jobDescription: jobDescription?.trim(),
    });

    // ============================================================
    // VALIDATE AI RESPONSE
    // ============================================================

    if (
      !roadmap ||
      !Array.isArray(roadmap.nodes) ||
      !Array.isArray(roadmap.edges)
    ) {
      console.error("❌ Invalid roadmap returned from service:", roadmap);

      res.status(500).json({
        success: false,
        message: "AI returned an invalid roadmap",
      });
      return;
    }

    console.log("✅ Roadmap ready:", {
      nodes: roadmap.nodes.length,
      edges: roadmap.edges.length,
    });

    // ============================================================
    // SUCCESS RESPONSE
    // ============================================================

    res.status(200).json({
      success: true,
      data: roadmap,
    });
  } catch (error: any) {
    console.error(
      "❌ Roadmap controller error:",
      error?.response?.data || error?.message || error,
    );

    res.status(500).json({
      success: false,
      message: error?.message || "Failed to generate AI roadmap",
    });
  }
};
