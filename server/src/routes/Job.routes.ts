import express from "express";
import {
  getActiveJobs,
  getJobById,
} from "../controllers/Job.controller"
import { protectStudent } from "../middleware/auth.middleware";

const router = express.Router();

router.get("/", protectStudent, getActiveJobs);

router.get("/:id", protectStudent, getJobById);

export default router;