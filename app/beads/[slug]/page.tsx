import { notFound } from "next/navigation";
import { ProductDetails } from "@/features/products/components/product-details";
import { toBoutiqueProduct } from "@/features/products/wordpress-product";
import { getProductDetailBySlug } from "@/lib/get-wordpress-product-detail";
import { BEADS_ENDPOINT } from "@/lib/secrets";

export default async function BeadPage({ params }: PageProps<"/beads/[slug]">) {
  const { slug } = await params;
  const bead = await getProductDetailBySlug(BEADS_ENDPOINT, slug);
  if (!bead) notFound();
  return <ProductDetails product={toBoutiqueProduct(bead, "beads")} gallery={bead.gallery} />;
}
