import express from "express";

import { analyzeATS, getLatestATS } from "../controllers/ats.controller";

import { protectStudent } from "../middleware/auth.middleware";

const router = express.Router();

router.post("/analyze", protectStudent, analyzeATS);

router.get("/latest", protectStudent, getLatestATS);

export default router;
