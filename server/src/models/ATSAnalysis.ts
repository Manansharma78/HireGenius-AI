import mongoose, { Document, Schema } from "mongoose";

export interface IATSAnalysis extends Document {
  studentId: mongoose.Types.ObjectId;

  jobDescription: string;

  resumeSnapshot: any;

  atsScore: number;

  matchedKeywords: string[];

  missingKeywords: string[];

  skillsMatch: {
    skill: string;
    matched: boolean;
  }[];

  recommendations: string[];

  analyzedAt: Date;

  createdAt: Date;
  updatedAt: Date;
}

const atsAnalysisSchema = new Schema<IATSAnalysis>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },

    jobDescription: {
      type: String,
      required: true,
    },

    // Snapshot of the resume used for this particular ATS scan
    resumeSnapshot: {
      type: Schema.Types.Mixed,
      required: true,
    },

    atsScore: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 100,
    },

    matchedKeywords: {
      type: [String],
      default: [],
    },

    missingKeywords: {
      type: [String],
      default: [],
    },

    skillsMatch: {
      type: [
        {
          skill: {
            type: String,
            default: "",
          },

          matched: {
            type: Boolean,
            default: false,
          },
        },
      ],
      default: [],
    },

    recommendations: {
      type: [String],
      default: [],
    },

    analyzedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

const ATSAnalysis =
  mongoose.models.ATSAnalysis ||
  mongoose.model<IATSAnalysis>("ATSAnalysis", atsAnalysisSchema);

export default ATSAnalysis;
