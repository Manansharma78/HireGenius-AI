import { Response } from "express";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import Application from "../models/Application";
import Job from "../models/Job";
import { RecruiterAuthRequest } from "../middleware/recruiterAuth.middlewre";
import Notification from "../models/Notification";

const allowedStatuses = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Selected",
  "Rejected",
  "Withdrawn",
] as const;

type ApplicationStatus = (typeof allowedStatuses)[number];

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendStatusEmail(
  email: string,
  candidateName: string,
  jobTitle: string,
  companyName: string,
  previousStatus: string,
  newStatus: string,
) {
  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS ||
    !process.env.SMTP_FROM
  ) {
    console.warn("Email notification skipped: SMTP configuration missing.");
    return;
  }

  const messages: Record<string, string> = {
    Applied: "Your application has been received.",
    "Under Review": "Your application is now being reviewed.",
    Shortlisted: "Congratulations! You have been shortlisted.",
    "Interview Scheduled":
      "Your application has progressed to the interview stage. The recruiter will share further details.",
    Selected: "Congratulations! You have been selected for this position.",
    Rejected: "The recruiter has updated the decision on your application.",
    Withdrawn: "Your application status has been updated to withdrawn.",
  };

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: `Application Update: ${jobTitle}`,
    text: `
Hello ${candidateName},

There is an update to your HireGenius job application.

Position: ${jobTitle}
Company: ${companyName}

Previous Status: ${previousStatus}
Current Status: ${newStatus}

${messages[newStatus] || "Your application status has changed."}

Please sign in to HireGenius to view your application.

Regards,
HireGenius Recruitment Team
    `,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#1e293b">
        <h2 style="color:#2563eb">HireGenius</h2>
        <h3>Application Status Update</h3>
        <p>Hello ${candidateName},</p>
        <p>There is an update to your job application.</p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px">
          <p><strong>Position:</strong> ${jobTitle}</p>
          <p><strong>Company:</strong> ${companyName}</p>
          <p><strong>Previous status:</strong> ${previousStatus}</p>
          <p><strong>Current status:</strong> ${newStatus}</p>
        </div>
        <p>${messages[newStatus] || "Your application status has changed."}</p>
        <p>Sign in to HireGenius to view your application.</p>
        <p>Regards,<br/>HireGenius Recruitment Team</p>
      </div>
    `,
  });
}

export const getRecruiterApplications = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const filter: Record<string, unknown> = {
      recruiterId: req.recruiterId,
    };

    if (req.query.status) {
      filter.status = String(req.query.status);
    }

    if (req.query.jobId) {
      const jobId = String(req.query.jobId);

      if (!mongoose.Types.ObjectId.isValid(jobId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid job ID",
        });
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
    console.error("Get recruiter applications error:", error);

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
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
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
    console.error("Get job applicants error:", error);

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

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    console.error("Get application details error:", error);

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
    const status = req.body?.status as ApplicationStatus;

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
    })
      .populate("studentId", "-password")
      .populate("jobId");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found or access denied",
      });
    }

    const previousStatus = application.status;

    if (previousStatus === status) {
      return res.status(200).json({
        success: true,
        message: "Application already has this status",
        application,
        emailSent: false,
      });
    }
    if (
      previousStatus === "Withdrawn" ||
      previousStatus === "Selected" ||
      previousStatus === "Rejected"
    ) {
      return res.status(400).json({
        success: false,
        message: `This application is ${previousStatus} and its status can no longer be changed.`,
      });
    }

    application.status = status;
    await application.save();
    

    // Update the database first.
    application.status = status;
    await application.save();

    

    const student = application.studentId as unknown as {
      fullName?: string;
      name?: string;
      email?: string;
    };

    const job = application.jobId as unknown as {
      title?: string;
      company?: string;
    };

    const notificationMessages: Record<
      string,
      { title: string; message: string }
    > = {
      Applied: {
        title: "Application received",
        message: `Your application for ${job?.title || "the position"} has been received.`,
      },
      "Under Review": {
        title: "Application under review",
        message: `Your application for ${job?.title || "the position"} is now under review.`,
      },
      Shortlisted: {
        title: "Congratulations! You've been shortlisted",
        message: `You have been shortlisted for ${job?.title || "the position"}.`,
      },
      "Interview Scheduled": {
        title: "Interview update",
        message: `Your application for ${job?.title || "the position"} has moved to the interview stage.`,
      },
      Selected: {
        title: "Congratulations! You've been selected",
        message: `You have been selected for ${job?.title || "the position"}.`,
      },
      Rejected: {
        title: "Application update",
        message: `Your application for ${job?.title || "the position"} was not selected.`,
      },
      Withdrawn: {
        title: "Application withdrawn",
        message: "Your application status has been updated to withdrawn.",
      },
    };

    const notification = notificationMessages[status];

    try {
      await Notification.create({
        recipientId: application.studentId as mongoose.Types.ObjectId,
        recipientRole: "student",
        type:
          status === "Shortlisted"
            ? "APPLICATION_SHORTLISTED"
            : status === "Interview Scheduled"
              ? "INTERVIEW_SCHEDULED"
              : status === "Selected"
                ? "APPLICATION_SELECTED"
                : status === "Rejected"
                  ? "APPLICATION_REJECTED"
                  : "APPLICATION_STATUS_UPDATED",
        title: notification.title,
        message: notification.message,
        relatedApplicationId: application._id,
        link: "/applications",
      });
    } catch (notificationError) {
      console.error("Student notification creation failed:", notificationError);
    }

    let emailSent = false;
    let emailError: string | undefined;

    if (student?.email) {
      try {
        await sendStatusEmail(
          student.email,
          student.fullName || student.name || "Candidate",
          job?.title || "Job Application",
          job?.company || "Recruiting Company",
          previousStatus,
          status,
        );

        emailSent = Boolean(
          process.env.SMTP_HOST &&
          process.env.SMTP_USER &&
          process.env.SMTP_PASS &&
          process.env.SMTP_FROM,
        );
      } catch (error) {
        console.error("Status notification email failed:", error);
        emailError =
          "Status updated, but email notification could not be sent.";
      }
    } else {
      emailError = "Status updated, but candidate email was unavailable.";
    }

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      previousStatus,
      application,
      emailSent,
      emailError,
    });
  } catch (error) {
    console.error("Update application status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update application status",
    });
  }
};

export const deleteRecruiterApplication = async (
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

    const application = await Application.findOneAndDelete({
      _id: id,
      recruiterId: req.recruiterId,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found or access denied",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    console.error("Delete application error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete application",
    });
  }
};
