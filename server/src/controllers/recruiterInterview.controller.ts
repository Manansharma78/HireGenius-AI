import { Response } from "express";
import mongoose from "mongoose";
import { RecruiterAuthRequest } from "../middleware/recruiterAuth.middlewre";
import Interview from "../models/Interview";
import Application from "../models/Application";

const validTypes = ["Online", "Phone", "In-person"];
const validStatuses = ["Scheduled", "Completed", "Cancelled", "Rescheduled"];

export const createInterview = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const recruiterId = req.recruiterId;

    if (!recruiterId || !mongoose.isValidObjectId(recruiterId)) {
      return res.status(401).json({ message: "Unauthorized recruiter" });
    }

    const {
      applicationId,
      title,
      scheduledAt,
      duration,
      type,
      meetingLink,
      location,
      interviewer,
      notes,
    } = req.body;

    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({ message: "Invalid application ID" });
    }

    if (!title?.trim() || !scheduledAt || !validTypes.includes(type)) {
      return res.status(400).json({
        message: "Title, interview date and valid interview type are required",
      });
    }

    const date = new Date(scheduledAt);

    if (Number.isNaN(date.getTime()) || date <= new Date()) {
      return res.status(400).json({
        message: "Interview must be scheduled for a future date",
      });
    }

    const parsedDuration = Number(duration ?? 30);

    if (
      !Number.isInteger(parsedDuration) ||
      parsedDuration < 15 ||
      parsedDuration > 480
    ) {
      return res.status(400).json({
        message: "Duration must be between 15 and 480 minutes",
      });
    }

    if (type === "Online" && !meetingLink?.trim()) {
      return res.status(400).json({
        message: "Meeting link is required for online interviews",
      });
    }

    if (type === "In-person" && !location?.trim()) {
      return res.status(400).json({
        message: "Location is required for in-person interviews",
      });
    }

    const application = await Application.findOne({
      _id: applicationId,
      recruiterId,
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found or access denied",
      });
    }

    const interview = await Interview.create({
      recruiterId,
      applicationId: application._id,
      studentId: application.studentId,
      jobId: application.jobId,
      title: title.trim(),
      scheduledAt: date,
      duration: parsedDuration,
      type,
      meetingLink: meetingLink?.trim(),
      location: location?.trim(),
      interviewer: interviewer?.trim(),
      notes: notes?.trim(),
    });

    await interview.populate([
      { path: "studentId", select: "fullName name email" },
      { path: "jobId", select: "title company" },
    ]);

    return res.status(201).json({
      message: "Interview scheduled successfully",
      interview,
    });
  } catch (error: unknown) {
    console.error("Create interview error:", error);
    return res.status(500).json({
      message: "Unable to schedule interview",
    });
  }
};

export const getRecruiterInterviews = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const recruiterId = req.recruiterId;

    if (!recruiterId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const interviews = await Interview.find({ recruiterId })
      .populate("studentId", "fullName name email")
      .populate("jobId", "title company")
      .populate("applicationId", "status appliedAt")
      .sort({ scheduledAt: 1 });

    return res.status(200).json({
      count: interviews.length,
      interviews,
    });
  } catch (error: unknown) {
    console.error("Get interviews error:", error);
    return res.status(500).json({
      message: "Unable to fetch interviews",
    });
  }
};

export const getInterviewById = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid interview ID" });
    }

    const interview = await Interview.findOne({
      _id: id,
      recruiterId: req.recruiterId,
    })
      .populate("studentId", "fullName name email")
      .populate("jobId", "title company")
      .populate("applicationId", "status appliedAt");

    if (!interview) {
      return res.status(404).json({ message: "Interview not found" });
    }

    return res.status(200).json({ interview });
  } catch (error: unknown) {
    console.error("Get interview error:", error);
    return res.status(500).json({
      message: "Unable to fetch interview",
    });
  }
};

export const updateInterview = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid interview ID" });
    }

    const allowedFields = [
      "title",
      "scheduledAt",
      "duration",
      "type",
      "meetingLink",
      "location",
      "interviewer",
      "notes",
      "status",
    ] as const;

    const updates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      updates.title !== undefined &&
      (typeof updates.title !== "string" || !updates.title.trim())
    ) {
      return res.status(400).json({ message: "Invalid interview title" });
    }

    if (
      updates.scheduledAt !== undefined &&
      Number.isNaN(new Date(String(updates.scheduledAt)).getTime())
    ) {
      return res.status(400).json({ message: "Invalid interview date" });
    }

    if (updates.duration !== undefined) {
      const parsedDuration = Number(updates.duration);

      if (
        !Number.isInteger(parsedDuration) ||
        parsedDuration < 15 ||
        parsedDuration > 480
      ) {
        return res.status(400).json({ message: "Invalid interview duration" });
      }

      updates.duration = parsedDuration;
    }

    if (
      updates.type !== undefined &&
      !validTypes.includes(String(updates.type))
    ) {
      return res.status(400).json({ message: "Invalid interview type" });
    }

    if (
      updates.status !== undefined &&
      !validStatuses.includes(String(updates.status))
    ) {
      return res.status(400).json({ message: "Invalid interview status" });
    }

    if (updates.scheduledAt !== undefined) {
      updates.scheduledAt = new Date(String(updates.scheduledAt));
    }

    const interview = await Interview.findOneAndUpdate(
      { _id: id, recruiterId: req.recruiterId },
      { $set: updates },
      { new: true, runValidators: true },
    )
      .populate("studentId", "fullName name email")
      .populate("jobId", "title company");

    if (!interview) {
      return res.status(404).json({ message: "Interview not found" });
    }

    return res.status(200).json({
      message: "Interview updated successfully",
      interview,
    });
  } catch (error: unknown) {
    console.error("Update interview error:", error);
    return res.status(500).json({
      message: "Unable to update interview",
    });
  }
};

export const deleteInterview = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid interview ID" });
    }

    const interview = await Interview.findOneAndDelete({
      _id: id,
      recruiterId: req.recruiterId,
    });

    if (!interview) {
      return res.status(404).json({ message: "Interview not found" });
    }

    return res.status(200).json({
      message: "Interview deleted successfully",
    });
  } catch (error: unknown) {
    console.error("Delete interview error:", error);
    return res.status(500).json({
      message: "Unable to delete interview",
    });
  }
};
