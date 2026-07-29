import { Router } from "express";
import type { InquiryStatus, LeadSource } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, "").trim();
}

/** Public: upsert lead by phone, create/update inquiry for a property */
router.post("/", async (req, res) => {
  const { name, phone, email, message, propertyId, source } = req.body as {
    name?: string;
    phone?: string;
    email?: string;
    message?: string;
    propertyId?: string;
    source?: LeadSource;
  };

  if (!name?.trim() || !phone?.trim()) {
    res.status(400).json({ error: "Name and phone are required" });
    return;
  }
  if (!propertyId) {
    res.status(400).json({ error: "Property is required" });
    return;
  }

  const property = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  const normalizedPhone = normalizePhone(phone);
  const leadSource = source ?? "website_form";

  const lead = await prisma.lead.upsert({
    where: { phone: normalizedPhone },
    create: {
      name: name.trim(),
      phone: normalizedPhone,
      email: email?.trim() || null,
      source: leadSource,
    },
    update: {
      name: name.trim(),
      email: email?.trim() || undefined,
    },
  });

  const inquiry = await prisma.inquiry.upsert({
    where: {
      propertyId_leadId: { propertyId, leadId: lead.id },
    },
    create: {
      propertyId,
      leadId: lead.id,
      message: message?.trim() || null,
      status: "new",
    },
    update: {
      message: message?.trim() || undefined,
      // Re-open if they inquire again
      status: "new",
    },
    include: {
      lead: true,
      property: { select: { id: true, title: true } },
    },
  });

  res.status(201).json(inquiry);
});

/** Admin: list all inquiries (optional filters) */
router.get("/", requireAuth, async (req, res) => {
  const { status, propertyId, followUpDays } = req.query;
  const where: Record<string, unknown> = {};

  if (status && typeof status === "string") where.status = status;
  if (propertyId && typeof propertyId === "string") where.propertyId = propertyId;

  if (followUpDays && typeof followUpDays === "string") {
    const days = Number(followUpDays);
    if (!Number.isNaN(days) && days > 0) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      where.AND = [
        { status: { notIn: ["closed_won", "closed_lost"] } },
        {
          OR: [{ lastContactedAt: null }, { lastContactedAt: { lt: cutoff } }],
        },
      ];
    }
  }

  const inquiries = await prisma.inquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      lead: true,
      property: { select: { id: true, title: true, coverImage: true, status: true } },
    },
  });

  res.json(inquiries);
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const inquiry = await prisma.inquiry.findUnique({
    where: { id },
    include: {
      lead: true,
      property: { select: { id: true, title: true, coverImage: true, status: true, price: true } },
    },
  });
  if (!inquiry) {
    res.status(404).json({ error: "Inquiry not found" });
    return;
  }
  res.json({
    ...inquiry,
    property: inquiry.property
      ? { ...inquiry.property, price: Number(inquiry.property.price) }
      : null,
  });
});

router.patch("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const { status, notes, lastContactedAt } = req.body as {
    status?: InquiryStatus;
    notes?: string;
    lastContactedAt?: string | null;
  };

  const data: {
    status?: InquiryStatus;
    notes?: string | null;
    lastContactedAt?: Date | null;
  } = {};

  if (status) data.status = status;
  if (notes !== undefined) data.notes = notes;
  if (lastContactedAt !== undefined) {
    data.lastContactedAt = lastContactedAt ? new Date(lastContactedAt) : null;
  } else if (status && status !== "new") {
    data.lastContactedAt = new Date();
  }

  try {
    const inquiry = await prisma.inquiry.update({
      where: { id },
      data,
      include: {
        lead: true,
        property: { select: { id: true, title: true } },
      },
    });
    res.json(inquiry);
  } catch {
    res.status(404).json({ error: "Inquiry not found" });
  }
});

export default router;
