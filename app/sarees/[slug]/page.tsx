import { notFound, unstable_rethrow } from "next/navigation";
import { ProductDetails } from "@/features/products/components/product-details";
import { boutiqueProducts } from "@/features/products/products";
import { toBoutiqueProduct } from "@/features/products/wordpress-product";
import { getSareeBySlug } from "@/lib/get-sarees";

export function generateStaticParams() {
  return boutiqueProducts.map(({ id }) => ({ slug: id }));
}

export default async function SareePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const localProduct = boutiqueProducts.find(({ id }) => id === slug);
  const saree = await getSareeBySlug(slug).catch((error: unknown) => {
    unstable_rethrow(error);
    if (!localProduct) throw error;
    return null;
  });
  const product = saree ? toBoutiqueProduct(saree, "sarees") : localProduct;
  if (!product) notFound();

  return <ProductDetails product={product} gallery={saree?.gallery} />;
}
