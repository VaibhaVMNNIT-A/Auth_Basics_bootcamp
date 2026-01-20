import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../data/auth";
import { User } from "../data/users";

export interface AuthRequest extends Request {
  user?: User;
}

/**
 * Middleware to verify the JWT token from cookies.
 * If valid, attaches the decoded user info to the request object.
 */
export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  // 1. Get the token from the "token" cookie
  const token = req.cookies.token;

  if (!token) {
    res.status(401).json({ message: "No token, authorization denied" });
    return;
  }

  try {
    // 2. Verify the token using our secret key
    const decoded = jwt.verify(token, JWT_SECRET) as User;
    
    // 3. Attach user info to the request for subsequent handlers
    req.user = decoded;
    
    // 4. Continue to the next middleware/route handler
    next();
  } catch (error) {
    // If verification fails, return 401
    res.status(401).json({ message: "Token is not valid" });
  }
};
