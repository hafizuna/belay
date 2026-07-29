import { Router } from "express";
import type { LeadSource } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, "").trim();
}

router.get("/", requireAuth, async (req, res) => {
  const { q } = req.query;
  const where =
    q && typeof q === "string" && q.trim()
      ? {
          OR: [
            { name: { contains: q.trim() } },
            { phone: { contains: q.trim() } },
            { email: { contains: q.trim() } },
          ],
        }
      : {};

  const leads = await prisma.lead.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      inquiries: {
        orderBy: { updatedAt: "desc" },
        include: {
          property: { select: { id: true, title: true, status: true, coverImage: true } },
        },
      },
      _count: { select: { inquiries: true } },
    },
  });

  res.json(leads);
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      inquiries: {
        orderBy: { updatedAt: "desc" },
        include: {
          property: {
            select: { id: true, title: true, status: true, coverImage: true, location: true, price: true },
          },
        },
      },
    },
  });
  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }
  res.json({
    ...lead,
    inquiries: lead.inquiries.map((inq) => ({
      ...inq,
      property: inq.property
        ? { ...inq.property, price: Number(inq.property.price) }
        : null,
    })),
  });
});

router.get("/:id/inquiries", requireAuth, async (req, res) => {
  const leadId = Number(req.params.id);
  const inquiries = await prisma.inquiry.findMany({
    where: { leadId },
    orderBy: { updatedAt: "desc" },
    include: {
      property: { select: { id: true, title: true, status: true, coverImage: true, location: true } },
    },
  });
  res.json(inquiries);
});

/** Admin: manually create a lead (and optional inquiry) */
router.post("/", requireAuth, async (req, res) => {
  const { name, phone, email, source, notes, propertyId, message } = req.body as {
    name?: string;
    phone?: string;
    email?: string;
    source?: LeadSource;
    notes?: string;
    propertyId?: string;
    message?: string;
  };

  if (!name?.trim() || !phone?.trim()) {
    res.status(400).json({ error: "Name and phone are required" });
    return;
  }

  const normalizedPhone = normalizePhone(phone);

  const lead = await prisma.lead.upsert({
    where: { phone: normalizedPhone },
    create: {
      name: name.trim(),
      phone: normalizedPhone,
      email: email?.trim() || null,
      source: source ?? "manual",
      notes: notes?.trim() || null,
    },
    update: {
      name: name.trim(),
      email: email?.trim() || undefined,
      notes: notes?.trim() || undefined,
      source: source ?? undefined,
    },
  });

  let inquiry = null;
  if (propertyId) {
    inquiry = await prisma.inquiry.upsert({
      where: { propertyId_leadId: { propertyId, leadId: lead.id } },
      create: {
        propertyId,
        leadId: lead.id,
        message: message?.trim() || null,
        status: "new",
      },
      update: {
        message: message?.trim() || undefined,
      },
    });
  }

  res.status(201).json({ lead, inquiry });
});

router.patch("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const { name, email, notes, source } = req.body as {
    name?: string;
    email?: string;
    notes?: string;
    source?: LeadSource;
  };

  try {
    const lead = await prisma.lead.update({
      where: { id },
      data: {
        name: name?.trim(),
        email: email !== undefined ? email.trim() || null : undefined,
        notes: notes !== undefined ? notes : undefined,
        source,
      },
    });
    res.json(lead);
  } catch {
    res.status(404).json({ error: "Lead not found" });
  }
});

export default router;
