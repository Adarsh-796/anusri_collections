import { notFound } from "next/navigation";
import { ProductDetails } from "@/features/products/components/product-details";
import { toBoutiqueProduct } from "@/features/products/wordpress-product";
import { getSareeById } from "@/features/sarees/get-saree-by-id";

export default async function SareeByIdPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();

  const saree = await getSareeById(Number(id));
  if (!saree) notFound();
  return <ProductDetails product={toBoutiqueProduct(saree, "sarees")} gallery={saree.gallery} />;
}
