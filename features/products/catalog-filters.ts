import type { BoutiqueProduct } from "./components/boutique-product-grid";
import type { ProductCollection } from "./products";

export type CatalogProduct = Omit<BoutiqueProduct, "price"> & {
  price: number;
  style?: string;
  material: string;
  color: string;
  occasions?: readonly string[];
};

export interface FilterOption {
  id: string;
  label: string;
  swatch?: string;
}

export interface CatalogFilterGroup {
  title: string;
  options: readonly FilterOption[];
}

const midrange = { id: "price:2", label: "₹10,000 to under ₹20,000" };

export const catalogFilters = {
  sarees: [
    { title: "Price", options: [midrange, { id: "price:3", label: "₹20,000 and above" }] },
  ],
  dresses: [
    { title: "Price", options: [midrange] },
  ],
  fabrics: [
    {
      title: "Price per meter",
      options: [
        { id: "price:0", label: "Under ₹1,500" },
        { id: "price:1", label: "₹1,500 to under ₹2,000" },
        { id: "price:2", label: "₹2,000 and above" },
      ],
    },
  ],
} satisfies Record<Exclude<ProductCollection, "beads">, CatalogFilterGroup[]>;
