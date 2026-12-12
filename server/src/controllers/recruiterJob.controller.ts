import { Response } from "express";
import mongoose from "mongoose";
import Job from "../models/Job";
import { RecruiterAuthRequest } from "../middleware/recruiterAuth.middlewre";

export const createJob = async (req: RecruiterAuthRequest, res: Response) => {
  try {
    const {
      title,
      company,
      location,
      employmentType,
      workMode,
      description,
      requiredSkills,
      preferredSkills,
      educationRequirements,
      experienceRequired,
      salaryMin,
      salaryMax,
      applicationDeadline,
    } = req.body;

    if (!title || !company || !description) {
      return res.status(400).json({
        success: false,
        message: "Title, company and description are required",
      });
    }

    if (
      salaryMin !== undefined &&
      salaryMax !== undefined &&
      Number(salaryMin) > Number(salaryMax)
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum salary cannot exceed maximum salary",
      });
    }

    const job = await Job.create({
      recruiterId: req.recruiterId,
      title,
      company,
      location,
      employmentType,
      workMode,
      description,
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [],
      preferredSkills: Array.isArray(preferredSkills) ? preferredSkills : [],
      educationRequirements: Array.isArray(educationRequirements)
        ? educationRequirements
        : [],
      experienceRequired,
      salaryMin,
      salaryMax,
      applicationDeadline: applicationDeadline || undefined,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Job published successfully",
      job,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Unable to publish job",
    });
  }
};

export const getRecruiterJobs = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const jobs = await Job.find({
      recruiterId: req.recruiterId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch your jobs",
    });
  }
};

export const updateJob = async (req: RecruiterAuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid job ID" });
    }

    const {
      title,
      company,
      location,
      employmentType,
      workMode,
      description,
      requiredSkills,
      preferredSkills,
      educationRequirements,
      experienceRequired,
      salaryMin,
      salaryMax,
      applicationDeadline,
    } = req.body;

    if (
      salaryMin !== undefined &&
      salaryMax !== undefined &&
      Number(salaryMin) > Number(salaryMax)
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum salary cannot exceed maximum salary",
      });
    }

    const fields = {
      title,
      company,
      location,
      employmentType,
      workMode,
      description,
      requiredSkills,
      preferredSkills,
      educationRequirements,
      experienceRequired,
      salaryMin,
      salaryMax,
      applicationDeadline,
    };

    const updates = Object.fromEntries(
      Object.entries(fields).filter(([, value]) => value !== undefined),
    );

    const job = await Job.findOneAndUpdate(
      { _id: id, recruiterId: req.recruiterId },
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or access denied",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Unable to update job",
    });
  }
};

export const toggleJobStatus = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const id = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid job ID" });
    }

    const job = await Job.findOne({
      _id: id,
      recruiterId: req.recruiterId,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or access denied",
      });
    }

    job.isActive = !job.isActive;
    await job.save();

    return res.status(200).json({
      success: true,
      message: job.isActive ? "Job activated" : "Job deactivated",
      job,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Unable to update job status",
    });
  }
};

export const deleteJob = async (req: RecruiterAuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid job ID" });
    }

    const job = await Job.findOneAndDelete({
      _id: id,
      recruiterId: req.recruiterId,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or access denied",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete job",
    });
  }
};
