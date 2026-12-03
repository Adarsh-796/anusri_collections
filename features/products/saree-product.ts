import type { Saree } from "@/lib/get-sarees";
import type { BoutiqueProduct } from "./components/boutique-product-card";

export function toSareeProduct(saree: Saree): BoutiqueProduct {
  return {
    id: `wp:saree:${saree.id}`,
    href: `/sarees/${saree.slug}`,
    title: saree.title,
    category: "Saree",
    price: saree.price ?? "Price on request",
    image: saree.primaryImage?.url ?? "/product-image-unavailable.svg",
    imageAlt: saree.primaryImage?.alt || saree.title,
  };
}
