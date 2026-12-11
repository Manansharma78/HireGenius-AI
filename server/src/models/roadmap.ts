import mongoose, { Document, Schema } from "mongoose";

export interface IRoadmap extends Document {
  studentId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  mode: "career" | "job";
  target: string;
  nodes: Record<string, unknown>[];
  edges: Record<string, unknown>[];
  completed: string[];
}

const roadmapSchema = new Schema<IRoadmap>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    mode: {
      type: String,
      enum: ["career", "job"],
      required: true,
    },
    target: {
      type: String,
      required: true,
    },
    nodes: {
      type: [Schema.Types.Mixed],
      required: true,
      default: [],
    },
    edges: {
      type: [Schema.Types.Mixed],
      required: true,
      default: [],
    },
    completed: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

roadmapSchema.index({ studentId: 1, mode: 1, target: 1 }, { unique: true });

export default mongoose.model<IRoadmap>("Roadmap", roadmapSchema);
