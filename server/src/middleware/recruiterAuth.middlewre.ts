import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface RecruiterAuthRequest extends Request {
  recruiterId?: string;
}

export const protectRecruiter = (
  req: RecruiterAuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies?.recruiterToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Recruiter not authorized",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!,
    ) as jwt.JwtPayload;

    if (!decoded.id || decoded.role !== "recruiter") {
      return res.status(401).json({
        success: false,
        message: "Invalid recruiter token",
      });
    }

    req.recruiterId = decoded.id;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired recruiter session",
    });
  }
};
