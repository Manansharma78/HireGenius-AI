import { Response } from "express";
import mongoose from "mongoose";
import Application from "../models/Application";
import Job from "../models/Job";
import Student from "../models/Student";
import { AuthRequest } from "../middleware/auth.middleware";

export const applyForJob = async (req: AuthRequest, res: Response) => {
  try {
    const jobId = String(req.params.jobId);
    const { coverLetter } = req.body;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid job ID" });
    }

    const job = await Job.findOne({ _id: jobId, isActive: true });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or no longer accepting applications",
      });
    }

    if (job.applicationDeadline && job.applicationDeadline < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Application deadline has passed",
      });
    }

    const student = await Student.findById(req.studentId);

    if (!student) {
      return res
        .status(404)
        .json({ success: false, message: "Student not found" });
    }

    const application = await Application.create({
      studentId: req.studentId,
      jobId,
      recruiterId: job.recruiterId,
      coverLetter:
        typeof coverLetter === "string" ? coverLetter.trim() : undefined,
      resumeUrl: student.resume || undefined,
      status: "Applied",
    });

    const populated = await Application.findById(application._id)
      .populate("jobId")
      .select("-__v");

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application: populated,
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    console.error("Apply for job error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to submit application",
    });
  }
};

export const getMyApplications = async (req: AuthRequest, res: Response) => {
  try {
    const applications = await Application.find({ studentId: req.studentId })
      .populate("jobId")
      .populate("recruiterId", "companyName")
      .sort({ appliedAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get student applications error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch applications",
    });
  }
};

export const getMyApplicationById = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid application ID" });
    }

    const application = await Application.findOne({
      _id: id,
      studentId: req.studentId,
    })
      .populate("jobId")
      .populate("recruiterId", "companyName");

    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
    }

    return res.status(200).json({ success: true, application });
  } catch (error) {
    console.error("Get application details error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch application details",
    });
  }
};

export const withdrawApplication = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid application ID" });
    }

    const application = await Application.findOne({
      _id: id,
      studentId: req.studentId,
    });

    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
    }

    if (["Selected", "Rejected", "Withdrawn"].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot withdraw an application with status: ${application.status}`,
      });
    }

    application.status = "Withdrawn";
    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application withdrawn successfully",
      application,
    });
  } catch (error) {
    console.error("Withdraw application error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to withdraw application",
    });
  }
};
