import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import validator from "validator";

import Recruiter from "../models/Recruiter";
import { RecruiterAuthRequest } from "../middleware/recruiterAuth.middlewre";

const createRecruiterToken = (id: string) => {
  return jwt.sign({ id, role: "recruiter" }, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
  });
};

const recruiterCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const registerRecruiter = async (req: Request, res: Response) => {
  try {
    const {
      fullName,
      companyName,
      email,
      password,
      website,
      industry,
      companySize,
    } = req.body;

    if (
      !fullName ||
      !companyName ||
      !email ||
      !password ||
      !industry ||
      !companySize
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingRecruiter = await Recruiter.findOne({
      email: normalizedEmail,
    });

    if (existingRecruiter) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const recruiter = await Recruiter.create({
      fullName: fullName.trim(),
      companyName: companyName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      website: website?.trim() || undefined,
      industry,
      companySize,
    });

    const token = createRecruiterToken(recruiter._id.toString());

    res.cookie("recruiterToken", token, recruiterCookieOptions);

    return res.status(201).json({
      success: true,
      message: "Recruiter registered successfully",
      recruiter: {
        id: recruiter._id,
        fullName: recruiter.fullName,
        companyName: recruiter.companyName,
        email: recruiter.email,
      },
    });
  } catch (error) {
    console.error("Recruiter registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const loginRecruiter = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const recruiter = await Recruiter.findOne({
      email: normalizedEmail,
    });

    if (!recruiter) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, recruiter.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = createRecruiterToken(recruiter._id.toString());

    res.cookie("recruiterToken", token, recruiterCookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      recruiter: {
        id: recruiter._id,
        fullName: recruiter.fullName,
        companyName: recruiter.companyName,
        email: recruiter.email,
      },
    });
  } catch (error) {
    console.error("Recruiter login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const getRecruiterProfile = async (
  req: RecruiterAuthRequest,
  res: Response,
) => {
  try {
    const recruiter = await Recruiter.findById(req.recruiterId).select(
      "-password",
    );

    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: "Recruiter not found",
      });
    }

    return res.status(200).json({
      success: true,
      recruiter,
    });
  } catch (error) {
    console.error("Recruiter profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const logoutRecruiter = async (req: Request, res: Response) => {
  res.clearCookie("recruiterToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  return res.status(200).json({
    success: true,
    message: "Recruiter logged out successfully",
  });
};
