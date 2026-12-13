import { Router } from "express";
import {
  createInterview,
  getRecruiterInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
} from "../controllers/recruiterInterview.controller";
import { protectRecruiter } from "../middleware/recruiterAuth.middlewre";

const router = Router();

router.use(protectRecruiter);

router.post("/", createInterview);
router.get("/", getRecruiterInterviews);
router.get("/:id", getInterviewById);
router.patch("/:id", updateInterview);
router.delete("/:id", deleteInterview);

export default router;
