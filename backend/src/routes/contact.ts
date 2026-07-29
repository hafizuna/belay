import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/", async (req, res) => {
  const { name, phone, email, interest, message, propertyId } = req.body as {
    name?: string;
    phone?: string;
    email?: string;
    interest?: string;
    message?: string;
    propertyId?: string;
  };

  if (!name?.trim() || !phone?.trim()) {
    res.status(400).json({ error: "Name and phone are required" });
    return;
  }

  const submission = await prisma.contactSubmission.create({
    data: {
      name: name.trim(),
      phone: phone.trim(),
      email: email?.trim() || null,
      interest: interest?.trim() || null,
      message: message?.trim() || null,
      propertyId: propertyId || null,
    },
  });

  // Also upsert as a lead so contact-page messages appear in CRM
  const normalizedPhone = phone.replace(/[^\d+]/g, "").trim();
  await prisma.lead.upsert({
    where: { phone: normalizedPhone },
    create: {
      name: name.trim(),
      phone: normalizedPhone,
      email: email?.trim() || null,
      source: "website_form",
      notes: [interest, message].filter(Boolean).join("\n") || null,
    },
    update: {
      name: name.trim(),
      email: email?.trim() || undefined,
    },
  });

  res.status(201).json({ id: submission.id });
});

router.get("/", requireAuth, async (_req, res) => {
  const submissions = await prisma.contactSubmission.findMany({
    orderBy: { createdAt: "desc" },
    include: { property: { select: { id: true, title: true } } },
  });
  res.json(submissions);
});

export default router;
