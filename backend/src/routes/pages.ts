import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { defaultAboutContent, defaultContactContent, defaultHomeContent } from "../seed/pageDefaults.js";

const defaults: Record<string, unknown> = {
  home: defaultHomeContent,
  about: defaultAboutContent,
  contact: defaultContactContent,
};

const router = Router();

router.get("/:slug", async (req, res) => {
  const slug = String(req.params.slug);
  const page = await prisma.pageContent.findUnique({ where: { slug } });
  if (page) {
    res.json({ slug, content: page.content });
    return;
  }
  if (defaults[slug]) {
    res.json({ slug, content: defaults[slug] });
    return;
  }
  res.status(404).json({ error: "Page not found" });
});

router.put("/:slug", requireAuth, async (req, res) => {
  const slug = String(req.params.slug);
  const { content } = req.body as { content?: unknown };
  if (!content || typeof content !== "object") {
    res.status(400).json({ error: "Content object required" });
    return;
  }

  const page = await prisma.pageContent.upsert({
    where: { slug },
    create: { slug, content: content as object },
    update: { content: content as object },
  });

  res.json({ slug: page.slug, content: page.content });
});

export default router;
