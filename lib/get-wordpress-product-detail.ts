import "server-only";
import { getProductImages, toProductListing, type WordPressProduct } from "@/lib/get-wordpress-product-page";


type ProductPost = WordPressProduct & {
  acf?: { image_2?: number | false | null; image_3?: number | false | null; image_4?: number | false | null };
};

export async function getProductDetailBySlug(endpoint: string, slug: string) {
  const url = new URL(endpoint);
  url.searchParams.set("slug", slug);
  url.searchParams.set("per_page", "1");
  return fetchProductDetail(url);
}

export async function fetchProductDetail(url: URL) {
  url.searchParams.set("_fields", "id,slug,title.rendered,acf.price,acf.primary_image,acf.image_2,acf.image_3,acf.image_4");
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      const error = await response.json().catch(() => null);
      if (!url.searchParams.has("slug") && error?.code === "rest_forbidden") return null;
    } else {
      await response.body?.cancel();
    }
    if (response.status === 404 && !url.searchParams.has("slug")) return null;
    throw new Error(`WordPress product request failed: ${response.status}`);
  }

  const data: ProductPost | ProductPost[] = await response.json();
  const post = Array.isArray(data) ? data[0] : data;
  if (!post) return null;
  const acf = post.acf;
  const imageIds = new Set([acf?.primary_image, acf?.image_2, acf?.image_3, acf?.image_4]
    .filter((id): id is number => typeof id === "number" && Number.isSafeInteger(id) && id > 0));
  const images = await getProductImages(imageIds);
  const orderedImages = Array.from(imageIds).flatMap(id => {
    const image = images.get(id);
    return image ? [image] : [];
  });
  return {
    ...toProductListing(post, images),
    primaryImage: orderedImages[0] ?? null,
    gallery: orderedImages.map(image => ({ id: String(image.id), src: image.url, alt: image.alt })),
  };
}
