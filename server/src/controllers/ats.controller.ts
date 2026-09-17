import { Response } from "express";

import Resume from "../models/Resume";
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

    if (!resume) {
      return res.status(400).json({
        success: false,
        message: "Resume is required",
      });
    }

    if (!jobDescription || !jobDescription.trim()) {
      return res.status(400).json({
        success: false,
        message: "Job description is required",
      });
    }

    // Run ATS-specific AI analysis
    const analysis = await analyzeResumeForATS(resume, jobDescription);

    // Save this ATS scan separately.
    // DO NOT modify Resume.aiAnalysis.
    const atsAnalysis = await ATSAnalysis.create({
      studentId: req.studentId,

      jobDescription,

      resumeSnapshot: resume,

      atsScore: analysis.atsScore ?? 0,

      matchedKeywords: analysis.matchedKeywords || [],

      missingKeywords: analysis.missingKeywords || [],

      skillsMatch: analysis.skillsMatch || [],

      recommendations: analysis.recommendations || [],

      analyzedAt: new Date(),
    });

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
  } catch (error: any) {
    console.error(
      "ATS controller error:",
      error?.response?.data || error?.message || error,
    );

    return res.status(500).json({
      success: false,
      message: "Unable to analyze resume",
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
  } catch (error: any) {
    console.error("Get latest ATS error:", error?.message || error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch ATS analysis",
    });
  }
};
