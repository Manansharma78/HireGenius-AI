import mongoose, { Schema, Document } from "mongoose";

export interface IStudent extends Document {
  fullName: string;
  email: string;
  password: string;
  college: string;
  degree: string;
  branch: string;
  graduationYear: number;
  profileImage?: string;
  resume?: string;
  createdAt: Date;
}

const studentSchema = new Schema<IStudent>(
  {
    fullName: {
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

    college: {
      type: String,
      required: true,
    },

    degree: {
      type: String,
      required: true,
    },

    branch: {
      type: String,
      required: true,
    },

    graduationYear: {
      type: Number,
      required: true,
    },

    profileImage: String,

    resume: String,
  },
  {
    timestamps: true,
  },
);

export default mongoose.model<IStudent>("Student", studentSchema);
