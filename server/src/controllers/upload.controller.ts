import { Request, Response } from "express";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import path from "path";
import fs from "fs/promises";
import { AuthRequest } from "../middleware/auth.middleware";

export const extractUploadedFile = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const file = req.file;
    const extension = path.extname(file.originalname).toLowerCase();

    let text = "";

    if (extension === ".txt") {
      text = file.buffer.toString("utf-8");
    } else if (extension === ".pdf") {
      const parser = new PDFParse({ data: file.buffer });

      try {
        const result = await parser.getText();
        text = result.text;
      } finally {
        await parser.destroy();
      }
    } else if (extension === ".docx") {
      const result = await mammoth.extractRawText({
        buffer: file.buffer,
      });

      text = result.value;
    } else {
      return res.status(400).json({
        success: false,
        message: "Unsupported file type. Please upload PDF, DOCX, or TXT.",
      });
    }

    if (!text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Could not extract readable text from this file.",
      });
    }

    return res.status(200).json({
      success: true,
      text: text.trim(),
      fileName: file.originalname,
    });
  } catch (error: unknown) {
    console.error("FILE EXTRACTION ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to extract file content",
    });
  }
};

export const uploadResume = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Student authentication required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF or DOCX resume",
      });
    }

    const extension = path.extname(req.file.originalname).toLowerCase();

    if (![".pdf", ".docx"].includes(extension)) {
      await fs.unlink(req.file.path).catch(() => undefined);

      return res.status(400).json({
        success: false,
        message: "Only PDF and DOCX resumes are allowed",
      });
    }

    const resumeUrl = `/uploads/resumes/${req.file.filename}`;

    return res.status(201).json({
      success: true,
      message: "Resume uploaded successfully",
      resumeUrl,
      fileName: req.file.originalname,
      fileSize: req.file.size,
    });
  } catch (error: unknown) {
    console.error("RESUME UPLOAD ERROR:", error);

    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(() => undefined);
    }

    return res.status(500).json({
      success: false,
      message: "Unable to upload resume",
    });
  }
};
