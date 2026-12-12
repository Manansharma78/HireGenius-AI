import express from "express";

import {
  createJob,
  getRecruiterJobs,
  updateJob,
  toggleJobStatus,
  deleteJob,
} from "../controllers/recruiterJob.controller";

import { protectRecruiter } from "../middleware/recruiterAuth.middlewre";

const router = express.Router();

// All recruiter job routes require authentication
router.use(protectRecruiter);

// Publish a job
router.post("/", createJob);

// Get all jobs posted by the recruiter
router.get("/", getRecruiterJobs);

// Edit a job
router.put("/:id", updateJob);

// Activate or deactivate a job
router.patch("/:id/status", toggleJobStatus);

// Delete a job
router.delete("/:id", deleteJob);

export default router;
