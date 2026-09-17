import { Router } from "express";
import { generateAIRoadmap } from "../controllers/roadmap.controller";
import { protectStudent } from "../middleware/auth.middleware";

const router = Router();

router.post("/generate", protectStudent, generateAIRoadmap);

export default router;
