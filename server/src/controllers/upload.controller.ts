import { Request, Response } from "express";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";

export const extractUploadedFile = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const file = req.file;

    const extension = "." + file.originalname.split(".").pop()?.toLowerCase();

    let text = "";

    if (extension === ".txt") {
      text = file.buffer.toString("utf-8");
    } else if (extension === ".pdf") {
      const parser = new PDFParse({
        data: file.buffer,
      });

      const result = await parser.getText();

      text = result.text;

      await parser.destroy();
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

    console.log(`FILE EXTRACTED: ${file.originalname}`);

    return res.status(200).json({
      success: true,
      text: text.trim(),
      fileName: file.originalname,
    });
  } catch (error: any) {
    console.error("FILE EXTRACTION ERROR:", error?.message || error);

    return res.status(500).json({
      success: false,
      message: "Unable to extract file content",
    });
  }
};
