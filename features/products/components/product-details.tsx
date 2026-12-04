import { ChevronDown, Phone, Video } from "lucide-react";
import type { BoutiqueProduct } from "./boutique-product-card";
import { AddToCartButton } from "./add-to-cart-button";
import { ProductCardPrice } from "./product-card";
import { ProductGallery, type GalleryImage } from "./product-gallery";
import { ProductEnquiry } from "./product-enquiry";
import { whatsAppDraftUrl } from "@/lib/whatsapp";

export function ProductDetails({ product, gallery }: {
  product: BoutiqueProduct & { material?: string };
  gallery?: GalleryImage[];
}) {
  const { id, title, image, color, category, material, price, priceUnit } = product;
  const phone = "+918019167233";
  const videoCallUrl = whatsAppDraftUrl(`I'd like to schedule a video call about ${title}.`);
  const images = gallery ?? ["overview", "pattern", "texture", "finish"].map(id => ({ id, src: image }));

  return (
    <main className="mx-auto grid max-w-screen-2xl items-start gap-8 px-gutter py-8 text-espresso md:grid-cols-2 lg:gap-14">
      <ProductGallery key={id} title={title} images={images.length ? images : [{ id: "overview", src: image }]} />
      <section className="min-w-0 space-y-6">
        <h1 className="font-heading text-3xl leading-tight sm:text-4xl">{title}</h1>
        <ProductCardPrice unit={priceUnit} className="text-xl">{price}</ProductCardPrice>
        <dl className="flex flex-wrap gap-3 text-sm">
          {[["Color", color], ["Category", category]].map(([label, value]) => value && (
            <div key={label} className="border border-border px-3 py-2">
              <dt className="text-xs text-text-secondary">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-2">
          <AddToCartButton product={product} className="w-full border border-burgundy bg-transparent uppercase tracking-widest text-burgundy hover:bg-burgundy hover:text-ivory" />
          <ProductEnquiry title={title} image={image} price={price} priceUnit={priceUnit} />
          <a href={`tel:${phone}`} className="bg-burgundy px-4 py-3 text-center font-semibold text-ivory">Call to order</a>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <a href={videoCallUrl} className="flex items-center gap-3 rounded-lg border border-border p-4">
            <Video aria-hidden="true" className="size-5 shrink-0 text-burgundy" />
            <span>Request a video call <small className="block text-text-secondary">Enquire on WhatsApp</small></span>
          </a>
          <a href={`tel:${phone}`} className="flex items-center gap-3 rounded-lg border border-border p-4">
            <Phone aria-hidden="true" className="size-5 shrink-0 text-burgundy" />
            <span>Call the boutique <small className="block text-text-secondary">+91 80191 67233</small></span>
          </a>
        </div>
        <div className="divide-y divide-border border border-border">
          {[
            ["Description", [title, material && `Material: ${material}`, color && `Color: ${color}`].filter(Boolean).join(". ") + "."],
            ["Shipping", "Contact the boutique for delivery availability, charges, and estimated arrival."],
          ].map(([label, content]) => (
            <details key={label} className="group px-4">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-xs tracking-widest uppercase [&::-webkit-details-marker]:hidden">
                {label}<ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
              </summary>
              <p className="pb-4 text-sm text-text-secondary">{content}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
