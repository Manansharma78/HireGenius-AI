import { Response } from "express";
import mongoose from "mongoose";
import Application from "../models/Application";
import Job from "../models/Job";
import { RecruiterAuthRequest } from "../middleware/recruiterAuth.middlewre";

const allowedStatuses = [
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Selected",
  "Rejected",
] as const;

export const getRecruiterApplications = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const filter: Record<string, unknown> = {
      recruiterId: req.recruiterId,
    };

    if (req.query.status) filter.status = String(req.query.status);

    if (req.query.jobId) {
      const jobId = String(req.query.jobId);

      if (!mongoose.Types.ObjectId.isValid(jobId)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid job ID" });
      }

      filter.jobId = jobId;
    }

    const applications = await Application.find(filter)
      .populate("studentId", "-password")
      .populate("jobId")
      .sort({ appliedAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch applicants",
    });
  }
};

export const getJobApplicants = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const jobId = String(req.params.jobId);

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid job ID" });
    }

    const job = await Job.findOne({
      _id: jobId,
      recruiterId: req.recruiterId,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or access denied",
      });
    }

    const applications = await Application.find({
      jobId,
      recruiterId: req.recruiterId,
    })
      .populate("studentId", "-password")
      .populate("jobId")
      .sort({ appliedAt: -1 });

    return res.status(200).json({
      success: true,
      job,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch job applicants",
    });
  }
};

export const getRecruiterApplicationById = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const id = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const application = await Application.findOne({
      _id: id,
      recruiterId: req.recruiterId,
    })
      .populate("studentId", "-password")
      .populate("jobId");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({ success: true, application });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch application details",
    });
  }
};

export const updateApplicationStatus = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const id = String(req.params.id);
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
        allowedStatuses,
      });
    }

    const application = await Application.findOne({
      _id: id,
      recruiterId: req.recruiterId,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found or access denied",
      });
    }

    if (["Selected", "Rejected", "Withdrawn"].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change final status: ${application.status}`,
      });
    }

    application.status = status;
    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Unable to update application status",
    });
  }
};
