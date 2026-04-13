import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "silent-server-secret-key-123";
const SESSION_COOKIE_NAME = "session_token";

// In-memory store for sessions (for demo purposes)
const sessions: Record<string, { email: string; otp: string; verified: boolean }> = {};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());

  // --- Auth Endpoints ---

  // Task 1: Fix Login
  app.post("/auth/login", (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    // In a real app, validate credentials here
    const loginSessionId = crypto.randomBytes(16).toString("hex");
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    sessions[loginSessionId] = { email, otp, verified: false };

    console.log(`[OTP] Session ${loginSessionId} generated for ${email}: ${otp}`);
    
    res.json({ loginSessionId, message: "OTP generated. Check server logs." });
  });

  // Task 2: Fix OTP Verification
  app.post("/auth/verify-otp", (req, res) => {
    const { loginSessionId, otp } = req.body;

    const session = sessions[loginSessionId];
    if (!session) {
      return res.status(401).json({ error: "Invalid session ID" });
    }

    if (session.otp !== otp) {
      return res.status(401).json({ error: "Invalid OTP" });
    }

    session.verified = true;
    
    // Set a session cookie
    res.cookie(SESSION_COOKIE_NAME, loginSessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 3600000, // 1 hour
    });

    res.json({ message: "OTP verified" });
  });

  // Task 3: Fix Token Generation
  app.post("/auth/token", (req, res) => {
    const sessionId = req.cookies[SESSION_COOKIE_NAME];

    if (!sessionId || !sessions[sessionId] || !sessions[sessionId].verified) {
      return res.status(401).json({ error: "Unauthorized: Valid session required" });
    }

    const session = sessions[sessionId];
    const accessToken = jwt.sign(
      { email: session.email, sessionId },
      JWT_SECRET,
      { expiresIn: "15m" }
    );

    res.json({ access_token: accessToken });
  });

  // Task 4: Fix Protected Route Access
  app.get("/protected", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized: No token provided" });
    }

    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      // Generate a unique success flag based on email (as per assignment)
      const successFlag = crypto.createHash("sha256").update(decoded.email).digest("hex").substring(0, 16).toUpperCase();

      res.json({
        message: "Access granted",
        user: decoded.email,
        successFlag: `SUCCESS-${successFlag}`
      });
    } catch (err) {
      return res.status(401).json({ error: "Unauthorized: Invalid or expired token" });
    }
  });

  // --- Vite / Static Files ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
