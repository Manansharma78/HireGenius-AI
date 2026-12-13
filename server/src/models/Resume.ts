import mongoose, { Document, Schema } from "mongoose";

export interface IResume extends Document {
  studentId: mongoose.Types.ObjectId;

  personalInfo: {
    fullName: string;
    headline: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    github: string;
    portfolio: string;
    summary: string;
  };

  education: {
    id: number;
    institution: string;
    degree: string;
    fieldOfStudy: string;
    startYear: string;
    endYear: string;
    grade: string;
    description: string;
  }[];

  skills: {
    technical: string[];
    soft: string[];
    tools: string[];
  };

  experience: {
    id: number;
    company: string;
    jobTitle: string;
    employmentType: string;
    location: string;
    startDate: string;
    endDate: string;
    currentlyWorking: boolean;
    responsibilities: string;
    achievements: string;
  }[];

  projects: {
    id: number;
    name: string;
    description: string;
    technologies: string;
    githubUrl: string;
    liveUrl: string;
    startDate: string;
    endDate: string;
    contributions: string;
  }[];

  certifications: {
    id: number;
    name: string;
    organization: string;
    issueDate: string;
    expiryDate: string;
    noExpiry: boolean;
    credentialId: string;
    credentialUrl: string;
  }[];

  achievements: {
    id: number;
    title: string;
    organization: string;
    date: string;
    position: string;
    description: string;
    credentialUrl: string;
  }[];

  aiAnalysis?: {
    resumeScore: number;
    atsScore: number;

    strengths: string[];
    weaknesses: string[];
    suggestions: string[];

    missingContent: string[];
    missingKeywords: string[];
    matchedKeywords: string[];

    skillsMatch: {
      skill: string;
      matched: boolean;
    }[];

    atsRecommendations: string[];

    analyzedAt: Date;
  };

  createdAt: Date;
  updatedAt: Date;
}

const resumeSchema = new Schema<IResume>(
  {
    // Student who owns this resume
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      unique: true,
      index: true,
    },

    // AI Analysis
    aiAnalysis: {
      resumeScore: {
        type: Number,
        default: 0,
      },

      atsScore: {
        type: Number,
        default: 0,
      },

      strengths: {
        type: [String],
        default: [],
      },

      weaknesses: {
        type: [String],
        default: [],
      },

      suggestions: {
        type: [String],
        default: [],
      },

      missingContent: {
        type: [String],
        default: [],
      },

      missingKeywords: {
        type: [String],
        default: [],
      },

      matchedKeywords: {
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

      atsRecommendations: {
        type: [String],
        default: [],
      },

      analyzedAt: {
        type: Date,
        default: null,
      },
    },

    // Personal Information
    personalInfo: {
      fullName: {
        type: String,
        default: "",
      },

      headline: {
        type: String,
        default: "",
      },

      email: {
        type: String,
        default: "",
      },

      phone: {
        type: String,
        default: "",
      },

      location: {
        type: String,
        default: "",
      },

      linkedin: {
        type: String,
        default: "",
      },

      github: {
        type: String,
        default: "",
      },

      portfolio: {
        type: String,
        default: "",
      },

      summary: {
        type: String,
        default: "",
      },
    },

    // Education
    education: [
      {
        id: {
          type: Number,
          required: true,
        },

        institution: {
          type: String,
          default: "",
        },

        degree: {
          type: String,
          default: "",
        },

        fieldOfStudy: {
          type: String,
          default: "",
        },

        startYear: {
          type: String,
          default: "",
        },

        endYear: {
          type: String,
          default: "",
        },

        grade: {
          type: String,
          default: "",
        },

        description: {
          type: String,
          default: "",
        },
      },
    ],

    // Skills
    skills: {
      technical: {
        type: [String],
        default: [],
      },

      soft: {
        type: [String],
        default: [],
      },

      tools: {
        type: [String],
        default: [],
      },
    },

    // Experience
    experience: [
      {
        id: {
          type: Number,
          required: true,
        },

        company: {
          type: String,
          default: "",
        },

        jobTitle: {
          type: String,
          default: "",
        },

        employmentType: {
          type: String,
          default: "Internship",
        },

        location: {
          type: String,
          default: "",
        },

        startDate: {
          type: String,
          default: "",
        },

        endDate: {
          type: String,
          default: "",
        },

        currentlyWorking: {
          type: Boolean,
          default: false,
        },

        responsibilities: {
          type: String,
          default: "",
        },

        achievements: {
          type: String,
          default: "",
        },
      },
    ],

    // Projects
    projects: [
      {
        id: {
          type: Number,
          required: true,
        },

        name: {
          type: String,
          default: "",
        },

        description: {
          type: String,
          default: "",
        },

        technologies: {
          type: String,
          default: "",
        },

        githubUrl: {
          type: String,
          default: "",
        },

        liveUrl: {
          type: String,
          default: "",
        },

        startDate: {
          type: String,
          default: "",
        },

        endDate: {
          type: String,
          default: "",
        },

        contributions: {
          type: String,
          default: "",
        },
      },
    ],

    // Certifications
    certifications: [
      {
        id: {
          type: Number,
          required: true,
        },

        name: {
          type: String,
          default: "",
        },

        organization: {
          type: String,
          default: "",
        },

        issueDate: {
          type: String,
          default: "",
        },

        expiryDate: {
          type: String,
          default: "",
        },

        noExpiry: {
          type: Boolean,
          default: false,
        },

        credentialId: {
          type: String,
          default: "",
        },

        credentialUrl: {
          type: String,
          default: "",
        },
      },
    ],

    // Achievements
    achievements: [
      {
        id: {
          type: Number,
          required: true,
        },

        title: {
          type: String,
          default: "",
        },

        organization: {
          type: String,
          default: "",
        },

        date: {
          type: String,
          default: "",
        },

        position: {
          type: String,
          default: "",
        },

        description: {
          type: String,
          default: "",
        },

        credentialUrl: {
          type: String,
          default: "",
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

// Prevent stale model/schema issues during development
const Resume =
  mongoose.models.Resume || mongoose.model<IResume>("Resume", resumeSchema);

export default Resume;
