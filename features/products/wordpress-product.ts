import type { ProductListing } from "@/lib/get-wordpress-product-page";
import type { BoutiqueProduct } from "./components/boutique-product-card";

export function toBoutiqueProduct(product: ProductListing, collection: "sarees" | "dresses"): BoutiqueProduct {
  const category = collection === "sarees" ? "Saree" : "Dress";
  return {
    id: `wp:${category.toLowerCase()}:${product.id}`,
    href: `/${collection}/${product.slug}`,
    title: product.title,
    category,
    price: product.price ?? "Price on request",
    image: product.primaryImage?.url ?? "/product-image-unavailable.svg",
    imageAlt: product.primaryImage?.alt || product.title,
  };
}
