import { Router } from "express";
import {
  registerStudent,
  loginStudent,
  getStudentProfile,
  logoutStudent,
} from "../controllers/auth.controller";
import { protectStudent } from "../middleware/auth.middleware";

const router = Router();

router.post("/register/student", registerStudent);
router.post("/login/student", loginStudent);
router.get("/me", protectStudent, getStudentProfile);
router.post("/logout", logoutStudent);

export default router;
