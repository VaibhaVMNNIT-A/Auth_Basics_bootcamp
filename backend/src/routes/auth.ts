import { Router, Response } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../data/auth";
import { findUser, verifyPassword } from "../utils/loginUtils";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { users } from "../data/users";
import { getCart, addToCart } from "../data/cart";

const router = Router();

// Login route: Handles user authentication and JWT generation
router.post("/login", async (req: any, res: Response) => {
  const { username, password } = req.body;

  // 1. Basic input validation
  if (!username || !password) {
    res.status(400).json({ message: "Username and password are required" });
    return;
  }

  // 2. Find user in the database
  const user = findUser(username);
  if (!user) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  // 3. Verify password hash
  const isPasswordValid = await verifyPassword(password, user.password);
  if (!isPasswordValid) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  // 4. Generate JWT with user info
  const token = jwt.sign(
    { username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  // 5. Set JWT in an HTTP-only cookie for better security
  res.cookie("token", token, {
    httpOnly: true, // Prevents client-side JS from accessing the cookie
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 3600000, // 1 hour
  });

  res.json({
    message: "Login successful",
    user: { username: user.username, role: user.role },
  });
});

// Logout route: Clears the authentication cookie
router.post("/logout", (_req: any, res: Response) => {
  res.clearCookie("token");
  res.json({ message: "Logged out successfully" });
});

// Get profile data (protected): Returns user info if authorized
router.get("/profile", authMiddleware, (req: AuthRequest, res: Response) => {
  const isAdmin = req.user?.role === "admin";
  if (isAdmin) {
    // Admins can see all users (demo purposes)
    res.json({
      users: users.map((u) => ({ username: u.username, role: u.role })),
    });
  } else {
    // Normal users only see their own info
    res.json({
      users: [{ username: req.user?.username, role: req.user?.role }],
    });
  }
});

// Get cart data (protected)
router.get("/cart", authMiddleware, (req: AuthRequest, res: Response) => {
  const username = req.user?.username;
  if (!username) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  
  const cart = getCart(username);
  res.json({ cart });
});

// Add to cart route (protected)
router.post("/add-to-cart", authMiddleware, (req: AuthRequest, res: Response) => {
  const username = req.user?.username;
  const { productId } = req.body;

  if (!username) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  if (!productId) {
    res.status(400).json({ message: "Product ID is required" });
    return;
  }

  addToCart(username, productId);
  res.json({ message: "Product added to cart", productId });
});

export default router;
