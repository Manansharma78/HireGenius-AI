import { Router } from "express";
import { getResume, saveResume } from "../controllers/resume.controller";
import { protectStudent } from "../middleware/auth.middleware";

const router = Router();

router.get("/", protectStudent, getResume);

router.put("/", protectStudent, saveResume);

export default router;
 