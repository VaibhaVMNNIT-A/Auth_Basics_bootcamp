import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import unprotectedRoutes from "./routes/unprotected";
import authRoutes from "./routes/auth";

const app = express();
const PORT = 8000;

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Auth routes
app.use(authRoutes);

// Unprotected routes
app.use(unprotectedRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});