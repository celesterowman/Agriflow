import type { Product } from "./types";

export const SEED_PRODUCTS: Product[] = [
  {
    id: "p-kgk",
    name: "Kangkung",
    sku: "KGK-001",
    unit: "ikat",
    category: "Daun",
    min: 10,
    initialStock: 30,
  },
  {
    id: "p-bym",
    name: "Bayam",
    sku: "BYM-002",
    unit: "ikat",
    category: "Daun",
    min: 8,
    initialStock: 20,
  },
  {
    id: "p-tmt",
    name: "Tomat",
    sku: "TMT-003",
    unit: "kg",
    category: "Buah",
    min: 10,
    initialStock: 25,
  },
  {
    id: "p-cbr",
    name: "Cabai Rawit",
    sku: "CBR-004",
    unit: "kg",
    category: "Buah",
    min: 5,
    initialStock: 8,
  },
  {
    id: "p-kol",
    name: "Kol",
    sku: "KOL-005",
    unit: "kg",
    category: "Sayur",
    min: 6,
    initialStock: 15,
  },
];
