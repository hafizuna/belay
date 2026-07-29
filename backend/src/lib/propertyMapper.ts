import type { Property } from "@prisma/client";
import type { Prisma } from "@prisma/client";

export interface PropertyDto {
  id: string;
  title: string;
  type: string;
  status: string;
  price: number;
  location: string;
  area: string;
  size_sqm: number;
  bedrooms?: number;
  bathrooms?: number;
  description: string;
  cover_image: string;
  gallery_images: string[];
  attributes: Record<string, unknown>;
  featured?: boolean;
  created_at: string;
}

export function toPropertyDto(p: Property): PropertyDto {
  return {
    id: p.id,
    title: p.title,
    type: p.type,
    status: p.status,
    price: Number(p.price),
    location: p.location,
    area: p.area ?? "",
    size_sqm: Number(p.sizeSqm),
    bedrooms: p.bedrooms ?? undefined,
    bathrooms: p.bathrooms ?? undefined,
    description: p.description ?? "",
    cover_image: p.coverImage ?? "",
    gallery_images: Array.isArray(p.galleryImages) ? (p.galleryImages as string[]) : [],
    attributes: typeof p.attributes === "object" && p.attributes !== null ? (p.attributes as Record<string, unknown>) : {},
    featured: p.featured,
    created_at: p.createdAt.toISOString().slice(0, 10),
  };
}

export interface CreatePropertyInput {
  title: string;
  type: string;
  status: string;
  price: number;
  location: string;
  area?: string;
  size_sqm: number;
  bedrooms?: number;
  bathrooms?: number;
  description?: string;
  cover_image?: string;
  gallery_images?: string[];
  attributes?: Record<string, unknown>;
  featured?: boolean;
}

export function fromPropertyInput(data: CreatePropertyInput) {
  return {
    title: data.title,
    type: data.type as Property["type"],
    status: data.status as Property["status"],
    price: BigInt(Math.round(data.price)),
    location: data.location,
    area: data.area ?? null,
    sizeSqm: data.size_sqm,
    bedrooms: data.bedrooms ?? null,
    bathrooms: data.bathrooms ?? null,
    description: data.description ?? null,
    coverImage: data.cover_image ?? null,
    galleryImages: (data.gallery_images ?? []) as Prisma.InputJsonValue,
    attributes: (data.attributes ?? {}) as Prisma.InputJsonValue,
    featured: data.featured ?? false,
  };
}
