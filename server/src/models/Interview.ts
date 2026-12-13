import mongoose, { Document, Schema, Types } from "mongoose";

export type InterviewStatus =
  | "Scheduled"
  | "Completed"
  | "Cancelled"
  | "Rescheduled";

export type InterviewType = "Online" | "Phone" | "In-person";

export interface IInterview extends Document {
  recruiterId: Types.ObjectId;
  applicationId: Types.ObjectId;
  studentId: Types.ObjectId;
  jobId: Types.ObjectId;
  title: string;
  scheduledAt: Date;
  duration: number;
  type: InterviewType;
  meetingLink?: string;
  location?: string;
  interviewer?: string;
  notes?: string;
  status: InterviewStatus;
  createdAt: Date;
  updatedAt: Date;
}

const interviewSchema = new Schema<IInterview>(
  {
    recruiterId: {
      type: Schema.Types.ObjectId,
      ref: "Recruiter",
      required: true,
      index: true,
    },
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    scheduledAt: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number,
      default: 30,
      min: 15,
      max: 480,
    },
    type: {
      type: String,
      enum: ["Online", "Phone", "In-person"],
      required: true,
    },
    meetingLink: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    interviewer: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["Scheduled", "Completed", "Cancelled", "Rescheduled"],
      default: "Scheduled",
    },
  },
  { timestamps: true },
);

interviewSchema.index({ recruiterId: 1, scheduledAt: 1 });
interviewSchema.index({ applicationId: 1 });

export default mongoose.model<IInterview>("Interview", interviewSchema);
