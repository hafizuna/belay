export type PropertyType =
  | "apartment"
  | "condominium"
  | "studio"
  | "villa"
  | "duplex"
  | "commercial"
  | "office"
  | "shop"
  | "warehouse"
  | "land";

export type PropertyStatus = "available" | "reserved" | "sold";

export type FieldDef =
  | { key: string; label: string; type: "number" | "text" | "boolean" }
  | { key: string; label: string; type: "select"; options: { value: string; label: string }[] };

export const propertyTypeLabels: Record<PropertyType, string> = {
  apartment: "Apartment",
  condominium: "Condominium",
  studio: "Studio",
  villa: "Villa",
  duplex: "Duplex / Townhouse",
  commercial: "Commercial",
  office: "Office",
  shop: "Shop / Retail",
  warehouse: "Warehouse",
  land: "Land",
};

/** Residential types that show bedroom/bathroom pills on cards */
export const residentialTypes: PropertyType[] = [
  "apartment",
  "condominium",
  "studio",
  "villa",
  "duplex",
];

export function showsBedBath(type: PropertyType): boolean {
  return residentialTypes.includes(type);
}

export const propertyTypes = Object.keys(propertyTypeLabels) as PropertyType[];

const furnishedField: FieldDef = {
  key: "furnished",
  label: "Furnishing Status",
  type: "select",
  options: [
    { value: "unfurnished", label: "Unfurnished" },
    { value: "semi", label: "Semi-Furnished" },
    { value: "fully", label: "Fully Furnished" },
  ],
};

export const propertyTypeFields: Record<PropertyType, FieldDef[]> = {
  apartment: [
    { key: "bedrooms", label: "Bedrooms", type: "number" },
    { key: "bathrooms", label: "Bathrooms", type: "number" },
    { key: "floor", label: "Floor Number", type: "number" },
    { key: "total_floors", label: "Total Floors in Building", type: "number" },
    { key: "elevator", label: "Elevator Available", type: "boolean" },
    { key: "parking", label: "Parking Available", type: "boolean" },
    { key: "balcony", label: "Balcony", type: "boolean" },
    furnishedField,
  ],
  condominium: [
    { key: "bedrooms", label: "Bedrooms", type: "number" },
    { key: "bathrooms", label: "Bathrooms", type: "number" },
    { key: "floor", label: "Floor Number", type: "number" },
    { key: "total_floors", label: "Total Floors in Building", type: "number" },
    { key: "condo_fee_etb", label: "Monthly Condo / Service Fee (ETB)", type: "number" },
    { key: "elevator", label: "Elevator Available", type: "boolean" },
    { key: "parking_spaces", label: "Parking Spaces", type: "number" },
    { key: "balcony", label: "Balcony", type: "boolean" },
    { key: "swimming_pool", label: "Swimming Pool", type: "boolean" },
    { key: "gym", label: "Gym / Fitness", type: "boolean" },
    { key: "security_24h", label: "24h Security", type: "boolean" },
    furnishedField,
  ],
  studio: [
    { key: "bathrooms", label: "Bathrooms", type: "number" },
    { key: "floor", label: "Floor Number", type: "number" },
    { key: "total_floors", label: "Total Floors in Building", type: "number" },
    { key: "kitchenette", label: "Kitchenette", type: "boolean" },
    { key: "elevator", label: "Elevator Available", type: "boolean" },
    { key: "parking", label: "Parking Available", type: "boolean" },
    { key: "balcony", label: "Balcony", type: "boolean" },
    furnishedField,
  ],
  villa: [
    { key: "bedrooms", label: "Bedrooms", type: "number" },
    { key: "bathrooms", label: "Bathrooms", type: "number" },
    { key: "floor_structure", label: "Floor Structure (e.g. G+2)", type: "text" },
    { key: "land_area_sqm", label: "Land / Compound Area (m²)", type: "number" },
    { key: "house_area_sqm", label: "House Built Area (m²)", type: "number" },
    { key: "compound_wall", label: "Compound Wall", type: "boolean" },
    { key: "garden_size_sqm", label: "Garden/Yard Size (m²)", type: "number" },
    { key: "parking_spaces", label: "Parking Spaces", type: "number" },
    { key: "servant_quarter", label: "Servant Quarter", type: "boolean" },
    furnishedField,
  ],
  duplex: [
    { key: "bedrooms", label: "Bedrooms", type: "number" },
    { key: "bathrooms", label: "Bathrooms", type: "number" },
    { key: "floor_structure", label: "Floor Structure (e.g. G+1)", type: "text" },
    { key: "levels", label: "Number of Levels", type: "number" },
    { key: "land_area_sqm", label: "Plot / Yard Area (m²)", type: "number" },
    { key: "house_area_sqm", label: "Built Area (m²)", type: "number" },
    { key: "shared_wall", label: "Shared Wall (townhouse)", type: "boolean" },
    { key: "parking_spaces", label: "Parking Spaces", type: "number" },
    { key: "private_entrance", label: "Private Entrance", type: "boolean" },
    furnishedField,
  ],
  commercial: [
    { key: "floor_level", label: "Floor Level / Position", type: "text" },
    { key: "power_supply_kva", label: "Power Supply (kVA)", type: "number" },
    { key: "loading_dock", label: "Loading Dock Available", type: "boolean" },
    { key: "frontage_m", label: "Frontage Width (m)", type: "number" },
    { key: "restrooms", label: "Restrooms", type: "number" },
    { key: "parking_spaces", label: "Parking Spaces", type: "number" },
  ],
  office: [
    { key: "floor_level", label: "Floor Level", type: "text" },
    { key: "meeting_rooms", label: "Meeting Rooms", type: "number" },
    { key: "workstations", label: "Workstations / Capacity", type: "number" },
    { key: "power_supply_kva", label: "Power Supply (kVA)", type: "number" },
    { key: "elevator", label: "Elevator Available", type: "boolean" },
    { key: "parking_spaces", label: "Parking Spaces", type: "number" },
    { key: "backup_generator", label: "Backup Generator", type: "boolean" },
    { key: "internet_ready", label: "Internet / Fiber Ready", type: "boolean" },
    furnishedField,
  ],
  shop: [
    { key: "floor_level", label: "Floor Level / Position", type: "text" },
    { key: "frontage_m", label: "Street Frontage (m)", type: "number" },
    { key: "display_windows", label: "Display Windows", type: "boolean" },
    { key: "storage_room", label: "Storage / Back Room", type: "boolean" },
    { key: "restrooms", label: "Restrooms", type: "number" },
    { key: "customer_parking", label: "Customer Parking", type: "boolean" },
    {
      key: "shutter_type",
      label: "Shutter / Entrance",
      type: "select",
      options: [
        { value: "rolling", label: "Rolling Shutter" },
        { value: "glass", label: "Glass Front" },
        { value: "both", label: "Glass + Shutter" },
      ],
    },
  ],
  warehouse: [
    { key: "clear_height_m", label: "Clear Height (m)", type: "number" },
    { key: "yard_size_sqm", label: "Yard / Compound (m²)", type: "number" },
    { key: "power_supply_kva", label: "Power Supply (kVA)", type: "number" },
    { key: "loading_dock", label: "Loading Dock Available", type: "boolean" },
    { key: "loading_bays", label: "Number of Loading Bays", type: "number" },
    { key: "office_annex", label: "Office Annex", type: "boolean" },
    { key: "road_access", label: "Truck Road Access", type: "boolean" },
    { key: "security_24h", label: "24h Security", type: "boolean" },
  ],
  land: [
    { key: "plot_size_sqm", label: "Plot Size (m²)", type: "number" },
    {
      key: "title_deed",
      label: "Title Deed Type",
      type: "select",
      options: [
        { value: "freehold", label: "Freehold" },
        { value: "lease", label: "Lease" },
      ],
    },
    { key: "road_access", label: "Road Access", type: "boolean" },
    {
      key: "zoning",
      label: "Zoning",
      type: "select",
      options: [
        { value: "residential", label: "Residential" },
        { value: "commercial", label: "Commercial" },
        { value: "mixed", label: "Mixed" },
        { value: "agricultural", label: "Agricultural" },
      ],
    },
    { key: "utilities_on_site", label: "Utilities On Site", type: "boolean" },
  ],
};

export function formatAttrValue(field: FieldDef, value: unknown): string {
  if (value === undefined || value === null || value === "") return "—";
  if (field.type === "boolean") return value ? "Yes" : "No";
  if (field.type === "select") {
    const opt = field.options.find((o) => o.value === value);
    return opt ? opt.label : String(value);
  }
  return String(value);
}
