
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

import {
  extractUploadedFile,
  uploadResume,
} from "../controllers/upload.controller";

import { protectStudent } from "../middleware/auth.middleware";

const router = express.Router();

// Existing extraction upload: keeps files in memory.
const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Persistent resume storage.
const resumeDirectory = path.resolve(process.cwd(), "uploads", "resumes");

fs.mkdirSync(resumeDirectory, { recursive: true });

const resumeStorage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, resumeDirectory);
  },
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${randomUUID()}${extension}`);
  },
});

const resumeUpload = multer({
  storage: resumeStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const allowed = [".pdf", ".docx"];

    if (!allowed.includes(extension)) {
      return callback(new Error("Only PDF and DOCX resumes are allowed."));
    }

    callback(null, true);
  },
});

// Existing Resume Builder / ATS extraction endpoint.
router.post("/extract", memoryUpload.single("file"), extractUploadedFile);

// New authenticated resume upload endpoint.
router.post(
  "/resume",
  protectStudent,
  resumeUpload.single("file"),
  uploadResume,
);

export default router;
