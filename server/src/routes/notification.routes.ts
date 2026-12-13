import express from "express";

import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../controllers/notification.controller";

import { protectStudent } from "../middleware/auth.middleware";
import { protectRecruiter } from "../middleware/recruiterAuth.middlewre";

const router = express.Router();

// Student notification APIs
router.get("/student", protectStudent, getNotifications);
router.get("/student/unread-count", protectStudent, getUnreadNotificationCount);
router.patch("/student/read-all", protectStudent, markAllNotificationsAsRead);
router.patch("/student/:id/read", protectStudent, markNotificationAsRead);

// Recruiter notification APIs
router.get("/recruiter", protectRecruiter, getNotifications);
router.get(
  "/recruiter/unread-count",
  protectRecruiter,
  getUnreadNotificationCount,
);
router.patch(
  "/recruiter/read-all",
  protectRecruiter,
  markAllNotificationsAsRead,
);
router.patch("/recruiter/:id/read", protectRecruiter, markNotificationAsRead);

export default router;
