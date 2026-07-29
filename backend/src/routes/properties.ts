import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { fromPropertyInput, toPropertyDto } from "../lib/propertyMapper.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function generateId() {
  return `p-${Date.now().toString(36)}`;
}

router.get("/", async (req, res) => {
  const { type, area, status, priceMax, featured } = req.query;
  const where: Record<string, unknown> = {};

  if (type && typeof type === "string") where.type = type;
  if (status && typeof status === "string") where.status = status;
  if (featured === "true") where.featured = true;
  if (area && typeof area === "string") {
    where.OR = [{ area: { contains: area } }, { location: { contains: area } }];
  }
  if (priceMax && typeof priceMax === "string") {
    where.price = { lte: BigInt(Math.round(Number(priceMax))) };
  }

  const properties = await prisma.property.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  res.json(properties.map(toPropertyDto));
});

router.get("/:id", async (req, res) => {
  const id = String(req.params.id);
  const property = await prisma.property.findUnique({ where: { id } });
  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }
  res.json(toPropertyDto(property));
});

/** Admin: who inquired about this property */
router.get("/:id/inquiries", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const inquiries = await prisma.inquiry.findMany({
    where: { propertyId: id },
    orderBy: { createdAt: "desc" },
    include: { lead: true },
  });
  res.json(inquiries);
});

router.post("/", requireAuth, async (req, res) => {
  const input = req.body;
  const data = fromPropertyInput(input);
  const property = await prisma.property.create({
    data: {
      id: generateId(),
      ...data,
      createdAt: new Date(),
    },
  });
  res.status(201).json(toPropertyDto(property));
});

router.put("/:id", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const input = req.body;
  const data = fromPropertyInput(input);
  try {
    const property = await prisma.property.update({
      where: { id },
      data,
    });
    res.json(toPropertyDto(property));
  } catch {
    res.status(404).json({ error: "Property not found" });
  }
});

router.patch("/:id/status", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const { status } = req.body as { status?: string };
  if (!status) {
    res.status(400).json({ error: "Status required" });
    return;
  }
  try {
    const property = await prisma.property.update({
      where: { id },
      data: { status: status as "available" | "reserved" | "sold" },
    });
    res.json(toPropertyDto(property));
  } catch {
    res.status(404).json({ error: "Property not found" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  try {
    await prisma.property.delete({ where: { id } });
    res.status(204).send();
  } catch {
    res.status(404).json({ error: "Property not found" });
  }
});

export default router;
