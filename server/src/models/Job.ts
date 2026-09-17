import mongoose, { Document, Schema } from "mongoose";

export interface IJob extends Document {
  recruiterId: mongoose.Types.ObjectId;

  title: string;
  company: string;
  location: string;
  employmentType: string;
  workMode: string;

  description: string;

  requiredSkills: string[];
  preferredSkills: string[];

  educationRequirements: string[];
  experienceRequired: string;

  salaryMin?: number;
  salaryMax?: number;

  applicationDeadline?: Date;

  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const jobSchema = new Schema<IJob>(
  {
    recruiterId: {
      type: Schema.Types.ObjectId,
      ref: "Recruiter",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    company: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      type: String,
      default: "",
      trim: true,
    },

    employmentType: {
      type: String,
      default: "Full-time",
    },

    workMode: {
      type: String,
      default: "On-site",
    },

    description: {
      type: String,
      required: true,
    },

    requiredSkills: {
      type: [String],
      default: [],
    },

    preferredSkills: {
      type: [String],
      default: [],
    },

    educationRequirements: {
      type: [String],
      default: [],
    },

    experienceRequired: {
      type: String,
      default: "Fresher",
    },

    salaryMin: {
      type: Number,
    },

    salaryMax: {
      type: Number,
    },

    applicationDeadline: {
      type: Date,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

const Job = mongoose.models.Job || mongoose.model<IJob>("Job", jobSchema);

export default Job;
