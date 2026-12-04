import type { ProductListing } from "@/lib/get-wordpress-product-page";
import type { BoutiqueProduct } from "./components/boutique-product-card";

import type { ProductCollection } from "./products";

export function toBoutiqueProduct(product: ProductListing, collection: ProductCollection): BoutiqueProduct {
  const category = { sarees: "Saree", dresses: "Dress", fabrics: "Fabric", beads: "Bead" }[collection];
  return {
    id: `wp:${category.toLowerCase()}:${product.id}`,
    href: collection === "sarees" ? `/sarees/id/${product.id}` : `/${collection}/${product.slug}`,
    title: product.title,
    category,
    priceUnit: collection === "fabrics" ? "meter" : undefined,
    price: product.price ?? "Price on request",
    image: product.primaryImage?.url ?? "/product-image-unavailable.svg",
    imageAlt: product.primaryImage?.alt || product.title,
  };
}
