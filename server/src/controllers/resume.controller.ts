import { Response } from "express";
import Resume from "../models/Resume";
import { AuthRequest } from "../middleware/auth.middleware";

export const getResume = async (req: AuthRequest, res: Response) => {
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
      return res.status(200).json({
        success: true,
        resume: null,
      });
    }

    return res.status(200).json({
      success: true,
      resume,
    });
  } catch (error) {
    console.error("Get resume error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const saveResume = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Not Authorized",
      });
    }

    const {
      personalInfo,
      education,
      skills,
      experience,
      projects,
      certifications,
      achievements,
    } = req.body;

    const updateData: Record<string, unknown> = {
      studentId: req.studentId,
    };

    // Only update sections that were actually sent
    if (personalInfo !== undefined) {
      updateData.personalInfo = personalInfo;
    }

    if (education !== undefined) {
      updateData.education = education;
    }

    if (skills !== undefined) {
      updateData.skills = {
        technical: Array.isArray(skills.technical) ? skills.technical : [],
        soft: Array.isArray(skills.soft) ? skills.soft : [],
        tools: Array.isArray(skills.tools) ? skills.tools : [],
      };
    }

    if (experience !== undefined) {
      updateData.experience = experience;
    }

    if (projects !== undefined) {
      updateData.projects = projects;
    }

    if (certifications !== undefined) {
      updateData.certifications = certifications;
    }

    if (achievements !== undefined) {
      updateData.achievements = achievements;
    }

    const resume = await Resume.findOneAndUpdate(
      {
        studentId: req.studentId,
      },
      {
        $set: updateData,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      },
    );

    return res.status(200).json({
      success: true,
      message: "Resume saved successfully",
      resume,
    });
  } catch (error) {
    console.error("Save resume error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
