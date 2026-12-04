import { notFound, unstable_rethrow } from "next/navigation";
import { toBoutiqueProduct } from "@/features/products/wordpress-product";
import { getProductDetailBySlug } from "@/lib/get-wordpress-product-detail";
import { DRESSES_ENDPOINT } from "@/lib/secrets";
import { ProductDetails } from "@/features/products/components/product-details";
import { dressProducts } from "@/features/products/products";

export function generateStaticParams() {
  return dressProducts.map(({ id }) => ({ slug: id }));
}

export default async function DressPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const localProduct = dressProducts.find(({ id }) => id === slug);
  const dress = await getProductDetailBySlug(DRESSES_ENDPOINT, slug).catch((error: unknown) => {
    unstable_rethrow(error);
    if (!localProduct) throw error;
    return null;
  });
  const product = dress ? toBoutiqueProduct(dress, "dresses") : localProduct;
  if (!product) notFound();

  return <ProductDetails product={product} gallery={dress?.gallery ?? []} />;
}
