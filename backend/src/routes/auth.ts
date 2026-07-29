import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ error: "Email and password required" });
    return;
  }

  const user = await prisma.adminUser.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  const secret = process.env.JWT_SECRET ?? "dev-secret";
  const token = jwt.sign({ email: user.email }, secret, { expiresIn: "7d" });
  res.json({ token, email: user.email });
});

router.get("/session", async (req, res) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.json({ session: null });
    return;
  }
  try {
    const secret = process.env.JWT_SECRET ?? "dev-secret";
    const payload = jwt.verify(header.slice(7), secret) as { email: string };
    res.json({ session: { email: payload.email } });
  } catch {
    res.json({ session: null });
  }
});

export default router;
