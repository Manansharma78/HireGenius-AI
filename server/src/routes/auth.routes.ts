import { Router } from "express";
import { registerStudent, loginStudent } from "../controllers/auth.controller";

const router = Router();

router.post("/register/student", registerStudent);
router.post("/login/student", loginStudent);

export default router;
