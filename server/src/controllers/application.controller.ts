import { Response } from "express";
import mongoose from "mongoose";
import { AuthRequest } from "../middleware/auth.middleware";
import Application from "../models/Application";
import Job from "../models/Job";
import Notification from "../models/Notification";
import nodemailer from "nodemailer";
import Recruiter from "../models/Recruiter";
import Student from "../models/Student";
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendNewApplicationEmail(
  recruiterEmail: string,
  recruiterName: string,
  candidateName: string,
  jobTitle: string,
  companyName: string,
) {
  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS ||
    !process.env.SMTP_FROM
  ) {
    console.warn("Recruiter email skipped: SMTP configuration missing.");
    return false;
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: recruiterEmail,
    subject: `New Application Received – ${jobTitle}`,
    text: `
Hello ,

A new candidate has applied for your job opening.

Candidate: ${candidateName}
Position: ${jobTitle}
Company: ${companyName}

Please log in to HireGenius to review the application.

Regards,
HireGenius Recruitment Team
    `,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#1e293b">
        <h2 style="color:#2563eb">HireGenius</h2>
        <h3>New Job Application Received</h3>
        <p>Hello ${recruiterName},</p>
        <p>A new candidate has applied for your job opening.</p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px">
          <p><strong>Candidate:</strong> ${candidateName}</p>
          <p><strong>Position:</strong> ${jobTitle}</p>
          <p><strong>Company:</strong> ${companyName}</p>
        </div>
        <p>Please log in to HireGenius to review the application.</p>
        <p>Regards,<br/>HireGenius Recruitment Team</p>
      </div>
    `,
  });

  return true;
}

export const applyForJob = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.studentId;
    const { jobId } = req.params;
    const body = req.body ?? {};

    const { coverLetter = "", resumeUrl = "" } = body;

    if (!studentId) {
      return res.status(401).json({
        success: false,
        message: "Student authentication required",
      });
    }

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      isActive: true,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or no longer active",
      });
    }

    const existingApplication = await Application.findOne({
      studentId,
      jobId,
      isDeleted: false,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    const application = await Application.create({
      studentId,
      jobId,
      recruiterId: job.recruiterId,
      coverLetter,
      resumeUrl,
      status: "Applied",
      isDeleted: false,
    });

    // Notify recruiter about the new application.
    try {
      await Notification.create({
        recipientId: job.recruiterId,
        recipientRole: "recruiter",
        type: "APPLICATION_RECEIVED",
        title: "New job application received",
        message: `A candidate has applied for ${job.title}.`,
        relatedApplicationId: application._id,
        link: `/recruiter/applications/${application._id}`,
      });
    } catch (notificationError) {
      console.error(
        "Recruiter notification creation failed:",
        notificationError,
      );
    }

    let recruiterEmailSent = false;

    try {
      const recruiter = await Recruiter.findById(job.recruiterId);

      if (recruiter?.email) {
        recruiterEmailSent = await sendNewApplicationEmail(
          recruiter.email,
          recruiter.fullName,
          "A candidate",
          job.title,
          recruiter.companyName,
        );
      }
    } catch (emailError) {
      console.error("Recruiter application email failed:", emailError);
    }

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
      recruiterEmailSent,
    });
  } catch (error: unknown) {
    console.error("Apply for job error:", error);

    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to submit application",
    });
  }
};

export const getMyApplications = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.studentId;

    if (!studentId) {
      return res.status(401).json({
        success: false,
        message: "Student authentication required",
      });
    }

    const applications = await Application.find({
      studentId,
      isDeleted: false,
    })
      .populate("jobId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error: unknown) {
    console.error("Get applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch applications",
    });
  }
};

export const getMyApplicationById = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.studentId;
    const { id } = req.params;

    if (!studentId) {
      return res.status(401).json({
        success: false,
        message: "Student authentication required",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const application = await Application.findOne({
      _id: id,
      studentId,
      isDeleted: false,
    }).populate("jobId");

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
  } catch (error: unknown) {
    console.error("Get application details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch application",
    });
  }
};


export const withdrawApplication = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.studentId;
    const { id } = req.params;

    if (!studentId) {
      return res.status(401).json({
        success: false,
        message: "Student authentication required",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const application = await Application.findOne({
      _id: id,
      studentId,
      isDeleted: false,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (
      application.status === "Selected" ||
      application.status === "Rejected"
    ) {
      return res.status(400).json({
        success: false,
        message: "This application can no longer be withdrawn",
      });
    }

    application.status = "Withdrawn";
    await application.save();

    // Recruiter in-app notification
    try {
      await Notification.create({
        recipientId: application.recruiterId,
        recipientRole: "recruiter",
        type: "APPLICATION_STATUS_UPDATED",
        title: "Application withdrawn",
        message: "A candidate has withdrawn their application.",
        relatedApplicationId: application._id,
        link: `/recruiter/applications/${application._id}`,
      });
    } catch (notificationError) {
      console.error("Withdrawal notification failed:", notificationError);
    }

    // Recruiter email notification

    // Recruiter email notification
    let recruiterEmailSent = false;

    try {
      const [recruiter, student, job] = await Promise.all([
        Recruiter.findById(application.recruiterId),
        Student.findById(studentId),
        Job.findById(application.jobId),
      ]);

      if (recruiter?.email && student && job) {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: process.env.SMTP_SECURE === "true",
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: recruiter.email,
          subject: "Application Withdrawal - HireGenius AI",
          text: `
Hello ${recruiter.companyName} Team,

A candidate named ${student.fullName} has withdrawn their application for the position of ${job.title}.

You can review your applications and manage other candidates through your HireGenius AI recruiter dashboard.

Regards,
HireGenius AI
      `,
          html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2>Application Withdrawn</h2>

          <p>Hello <strong>${recruiter.companyName} Team</strong>,</p>

          <p>
            A candidate named
            <strong>${student.fullName}</strong>
            has withdrawn their application for the position of
            <strong>${job.title}</strong>.
          </p>

          <p>
            You can review your applications and manage other candidates
            through your HireGenius AI recruiter dashboard.
          </p>

          <p>
            Regards,<br />
            <strong>HireGenius AI</strong>
          </p>
        </div>
      `,
        });

        recruiterEmailSent = true;
      }
    } catch (emailError) {
      console.error("Recruiter withdrawal email failed:", emailError);
    }

    return res.status(200).json({
      success: true,
      message: "Application withdrawn successfully",
      application,
      recruiterEmailSent,
    });
  } catch (error: unknown) {
    console.error("Withdraw application error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to withdraw application",
    });
  }
};
