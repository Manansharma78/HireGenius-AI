import express from "express";
import multer from "multer";
import { extractUploadedFile } from "../controllers/upload.controller";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

router.post("/extract", upload.single("file"), extractUploadedFile);

export default router;
