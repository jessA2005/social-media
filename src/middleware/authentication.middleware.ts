import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import { SYS_ROLE } from "../common";
import { User } from "../DB/models/user/user.model";

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authentication token missing or invalid" });
    }

    const token = authHeader.split(" ")[1];
    const secret = (process.env.JWT_SECRET || "default_secret") as string;
    
    // Verify token
    const decoded = jwt.verify(token, secret) as any;
    
    // Find user
    const user = await User.findById((decoded.sub || decoded._id) as any);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    
    if (user.isDeleted) {
      return res.status(401).json({ message: "User account deleted" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

export const authorize = (roles: SYS_ROLE[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role as SYS_ROLE)) {
      return res.status(403).json({ message: "Forbidden: Insufficient privileges" });
    }
    next();
  };
};
