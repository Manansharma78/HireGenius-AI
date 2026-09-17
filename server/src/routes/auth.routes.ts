import express from "express";

import {
  registerStudent,
  loginStudent,
  getStudentProfile,
  logoutStudent,
} from "../controllers/auth.controller";

import { protectStudent } from "../middleware/auth.middleware";

const router = express.Router();

router.post("/register/student", registerStudent);

router.post("/login/student", loginStudent);

router.get("/me", protectStudent, getStudentProfile);

router.post("/logout", protectStudent, logoutStudent);

export default router;
