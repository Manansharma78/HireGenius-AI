import { Response } from "express";


import ATSAnalysis from "../models/ATSAnalysis";

import { AuthRequest } from "../middleware/auth.middleware";
import { analyzeResumeForATS } from "../services/ats.service";

export const analyzeATS = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Not Authorized",
      });
    }

    const { resume, jobDescription } = req.body;

    if (!resume || (typeof resume !== "string" && typeof resume !== "object")) {
      return res.status(400).json({
        success: false,
        message: "Resume is required",
      });
    }

    if (typeof jobDescription !== "string" || !jobDescription.trim()) {
      return res.status(400).json({
        success: false,
        message: "Job description is required",
      });
    }

    console.log("STARTING ATS ANALYSIS...");

    const analysis = await analyzeResumeForATS(resume, jobDescription);

    // Save ATS results separately.
    // Do not modify Resume.aiAnalysis.
    const atsAnalysis = await ATSAnalysis.create({
      studentId: req.studentId,
      jobDescription,
      resumeSnapshot: resume,
      atsScore: analysis.atsScore,
      matchedKeywords: analysis.matchedKeywords,
      missingKeywords: analysis.missingKeywords,
      skillsMatch: analysis.skillsMatch,
      recommendations: analysis.recommendations,
      analyzedAt: new Date(),
    });

    console.log("ATS ANALYSIS SAVED SUCCESSFULLY");

    return res.status(200).json({
      success: true,
      analysis: {
        id: atsAnalysis._id,
        atsScore: atsAnalysis.atsScore,
        matchedKeywords: atsAnalysis.matchedKeywords,
        missingKeywords: atsAnalysis.missingKeywords,
        skillsMatch: atsAnalysis.skillsMatch,
        recommendations: atsAnalysis.recommendations,
        analyzedAt: atsAnalysis.analyzedAt,
      },
    });
  } catch (error: unknown) {
    console.error(
      "ATS controller error:",
      error instanceof Error ? error.message : error,
    );

    return res.status(500).json({
      success: false,
      message: "Unable to analyze resume. Please try again.",
    });
  }
};

export const getLatestATS = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Not Authorized",
      });
    }

    const latestATS = await ATSAnalysis.findOne({
      studentId: req.studentId,
    }).sort({
      analyzedAt: -1,
    });

    if (!latestATS) {
      return res.status(200).json({
        success: true,
        analysis: null,
      });
    }

    return res.status(200).json({
      success: true,
      analysis: {
        id: latestATS._id,
        atsScore: latestATS.atsScore,
        matchedKeywords: latestATS.matchedKeywords,
        missingKeywords: latestATS.missingKeywords,
        skillsMatch: latestATS.skillsMatch,
        recommendations: latestATS.recommendations,
        analyzedAt: latestATS.analyzedAt,
      },
    });
  } catch (error: unknown) {
    console.error(
      "Get latest ATS error:",
      error instanceof Error ? error.message : error,
    );

    return res.status(500).json({
      success: false,
      message: "Unable to fetch ATS analysis",
    });
  }
};
