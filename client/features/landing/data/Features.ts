import {
  Brain,
  FileText,
  Target,
  TrendingUp,
  Briefcase,
  Sparkles,
} from "lucide-react";

export const features = [
  {
    title: "AI Resume Builder",
    description: "Create ATS-friendly resumes in minutes.",
    icon: FileText,
    large: false,
  },
  {
    title: "ATS Resume Scanner",
    description: "Instant ATS score with AI suggestions.",
    icon: Sparkles,
    large: false,
  },
  {
    title: "AI Career Roadmap",
    description:
      "Get a personalized roadmap with skills, projects and courses.",
    icon: Brain,
    large: true,
  },
  {
    title: "Skill Gap Analyzer",
    description: "Compare your resume against your dream job.",
    icon: Target,
    large: false,
  },
  {
    title: "AI Job Matching",
    description: "Find jobs ranked by AI compatibility.",
    icon: Briefcase,
    large: false,
  },
  {
    title: "Resume Analytics",
    description: "Track resume score and application success.",
    icon: TrendingUp,
    large: false,
  },
];
