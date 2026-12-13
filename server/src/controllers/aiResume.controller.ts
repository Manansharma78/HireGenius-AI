import { Response } from "express";

import Resume from "../models/Resume";
import { AuthRequest } from "../middleware/auth.middleware";
import { analyzeResumeWithAI } from "../services/aiResume.service";

export const analyzeStudentResume = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Not Authorized",
      });
    }

    const resume = await Resume.findOne({
      studentId: req.studentId,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Please create your resume first",
      });
    }

    // Generate AI resume analysis
    const analysis = await analyzeResumeWithAI(resume.toObject());

    // Preserve the existing ATS analysis
    const previousAnalysis = resume.aiAnalysis;

    resume.aiAnalysis = {
      resumeScore: analysis.resumeScore,
      atsScore: previousAnalysis?.atsScore ?? 0,

      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      suggestions: analysis.suggestions,
      missingContent: analysis.missingContent,

      missingKeywords: previousAnalysis?.missingKeywords ?? [],
      matchedKeywords: previousAnalysis?.matchedKeywords ?? [],
      skillsMatch: previousAnalysis?.skillsMatch ?? [],
      atsRecommendations: previousAnalysis?.atsRecommendations ?? [],

      analyzedAt: new Date(),
    };

    await resume.save();

    return res.status(200).json({
      success: true,
      message: "Resume analyzed successfully",
      analysis: resume.aiAnalysis,
    });
  } catch (error) {
    console.error("Resume AI analysis error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to analyze resume",
    });
  }
};
