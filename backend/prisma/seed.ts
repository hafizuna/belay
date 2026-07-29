import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { defaultAboutContent, defaultContactContent, defaultHomeContent } from "../src/seed/pageDefaults.js";
import { seedProperties } from "../src/seed/properties.js";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "admin@belayhomes.et";
  const password = process.env.ADMIN_PASSWORD ?? "belay2026";
  const hash = await bcrypt.hash(password, 10);

  await prisma.adminUser.upsert({
    where: { email },
    create: { email, passwordHash: hash },
    update: {},
  });
  console.log(`Admin user ready: ${email}`);

  const settingsCount = await prisma.siteSettings.count();
  if (settingsCount === 0) {
    await prisma.siteSettings.create({
      data: {
        displayName: "Belay",
        title: "Real Estate Advisor",
        bio: "With over five years advising buyers, sellers, and investors across Addis Ababa, I help clients navigate the market with clarity and confidence. My focus is verified listings, honest guidance, and end-to-end support — from the first viewing to closing.",
        photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80",
        phone: "+251 911 000 000",
        whatsapp: "+251911000000",
        telegram: "belayhomes",
        email: "hello@belayhomes.et",
        facebook: "",
        instagram: "",
        linkedin: "",
        tiktok: "",
        areasServed: "Bole, Old Airport, CMC, Kazanchis, Summit, Ayat, and surrounding areas of Addis Ababa",
      },
    });
    console.log("Site settings seeded.");
  }

  const pages = [
    { slug: "home", content: defaultHomeContent },
    { slug: "about", content: defaultAboutContent },
    { slug: "contact", content: defaultContactContent },
  ];

  for (const page of pages) {
    await prisma.pageContent.upsert({
      where: { slug: page.slug },
      create: { slug: page.slug, content: page.content },
      update: {},
    });
  }
  console.log("Page content seeded.");

  for (const p of seedProperties) {
    await prisma.property.upsert({
      where: { id: p.id },
      create: p,
      update: {},
    });
  }
  console.log("Properties seeded.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
