import mongoose, { Document, Schema } from "mongoose";

export type ApplicationStatus =
  | "Applied"
  | "Under Review"
  | "Shortlisted"
  | "Interview Scheduled"
  | "Selected"
  | "Rejected"
  | "Withdrawn";

export interface IApplication extends Document {
  studentId: mongoose.Types.ObjectId;
  jobId: mongoose.Types.ObjectId;
  recruiterId: mongoose.Types.ObjectId;
  status: ApplicationStatus;
  coverLetter?: string;
  resumeUrl?: string;
  appliedAt: Date;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedByRecruiterId?: mongoose.Types.ObjectId;
  updatedAt: Date;
}

const applicationSchema = new Schema<IApplication>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
      index: true,
    },
    recruiterId: {
      type: Schema.Types.ObjectId,
      ref: "Recruiter",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: [
        "Applied",
        "Under Review",
        "Shortlisted",
        "Interview Scheduled",
        "Selected",
        "Rejected",
        "Withdrawn",
      ],
      default: "Applied",
      required: true,
    },
    coverLetter: {
      type: String,
      trim: true,
      maxlength: 5000,
    },
    resumeUrl: {
      type: String,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
    },
    deletedByRecruiterId: {
      type: Schema.Types.ObjectId,
      ref: "Recruiter",
    },
  },
  {
    timestamps: true,
  },
);

// Only one active application per student per job.
// Deleted applications remain stored for audit purposes.
applicationSchema.index(
  { studentId: 1, jobId: 1 },
  {
    unique: true,
    partialFilterExpression: { isDeleted: false },
  },
);

const Application =
  mongoose.models.Application ||
  mongoose.model<IApplication>("Application", applicationSchema);

export default Application;
