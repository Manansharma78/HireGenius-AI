import express from "express";

import {
  getRecruiterApplications,
  getJobApplicants,
  getRecruiterApplicationById,
  updateApplicationStatus,
  deleteRecruiterApplication,
} from "../controllers/recruiterApplication.controller";

import { protectRecruiter } from "../middleware/recruiterAuth.middlewre";

const router = express.Router();

router.delete("/:id", protectRecruiter, deleteRecruiterApplication);

// All recruiter application routes require authentication
router.use(protectRecruiter);

// Get all applicants across recruiter's jobs
router.get("/", getRecruiterApplications);

// Get applicants for a particular job
router.get("/job/:jobId", getJobApplicants);

// Get individual application details
router.get("/:id", getRecruiterApplicationById);

// Update application status
router.patch("/:id/status", updateApplicationStatus);

export default router;
