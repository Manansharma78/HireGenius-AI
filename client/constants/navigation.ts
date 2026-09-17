import {
  LayoutDashboard,
  FileText,
  ScanSearch,
  Briefcase,
  Route,
  ClipboardList,
  User,
  Settings,
} from "lucide-react";

export const studentNavigation = [
  {
    title: "Dashboard",
    href: "/student/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Resume Builder",
    href: "/student/resume",
    icon: FileText,
  },
  {
    title: "ATS Scanner",
    href: "/student/ats",
    icon: ScanSearch,
  },
  {
    title: "Job Matching",
    href: "/student/jobs",
    icon: Briefcase,
  },
  {
    title: "Career Roadmap",
    href: "/student/roadmap",
    icon: Route,
  },
  {
    title: "Applications",
    href: "/student/applications",
    icon: ClipboardList,
  },
  {
    title: "Profile",
    href: "/student/profile",
    icon: User,
  },
  {
    title: "Settings",
    href: "/student/settings",
    icon: Settings,
  },
];
