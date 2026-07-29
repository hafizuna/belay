import type { PropertyType, PropertyStatus } from "@/config/propertyTypeFields";

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  status: PropertyStatus;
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
