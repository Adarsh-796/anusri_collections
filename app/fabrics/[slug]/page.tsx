import { notFound } from "next/navigation";
import { toBoutiqueProduct } from "@/features/products/wordpress-product";
import { getProductDetailBySlug } from "@/lib/get-wordpress-product-detail";
import { FABRICS_ENDPOINT } from "@/lib/secrets";
import { ProductDetails } from "@/features/products/components/product-details";
import { fabricProducts } from "@/features/products/products";

export function generateStaticParams() {
  return fabricProducts.map(({ id }) => ({ slug: id }));
}

export default async function FabricPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const fabric = await getProductDetailBySlug(FABRICS_ENDPOINT, slug);
  const product = fabric
    ? toBoutiqueProduct(fabric, "fabrics")
    : fabricProducts.find(({ id }) => id === slug);
  if (!product) notFound();

  return <ProductDetails product={product} gallery={fabric?.gallery ?? []} />;
}
