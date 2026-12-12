import express from "express";

import {
  applyForJob,
  getMyApplications,
  getMyApplicationById,
  withdrawApplication,
} from "../controllers/application.controller";

import { protectStudent } from "../middleware/auth.middleware";

const router = express.Router();

// All application routes require student authentication
router.use(protectStudent);

// Apply for a job
router.post("/jobs/:jobId/apply", applyForJob);

// Get all applications of the logged-in student
router.get("/my", getMyApplications);

// Get application details
router.get("/my/:id", getMyApplicationById);

// Withdraw an application
router.patch("/my/:id/withdraw", withdrawApplication);

export default router;
