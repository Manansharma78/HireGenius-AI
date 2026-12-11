import { Router } from "express";

import { analyzeStudentResume } from "../controllers/aiResume.controller";

import { protectStudent } from "../middleware/auth.middleware";

const router = Router();

router.get("/analyze", protectStudent, analyzeStudentResume);

export default router;

