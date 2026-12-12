import { Router } from "express";

import {
  registerRecruiter,
  loginRecruiter,
  getRecruiterProfile,
  logoutRecruiter,
} from "../controllers/recruiterAuth.controller";

import { protectRecruiter } from "../middleware/recruiterAuth.middlewre";

const router = Router();

// Public routes
router.post("/register", registerRecruiter);
router.post("/login", loginRecruiter);

// Protected routes
router.get("/me", protectRecruiter, getRecruiterProfile);
router.post("/logout", protectRecruiter, logoutRecruiter);

export default router;
