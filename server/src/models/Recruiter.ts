import mongoose, { Schema, Document } from "mongoose";

export interface IRecruiter extends Document {
  fullName: string;
  companyName: string;
  email: string;
  password: string;
  website?: string;
  industry: string;
  companySize: string;
  createdAt: Date;
}

const recruiterSchema = new Schema<IRecruiter>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    companyName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
    },

    website: {
      type: String,
    },

    industry: {
      type: String,
      required: true,
    },

    companySize: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model<IRecruiter>("Recruiter", recruiterSchema);
