"use client";

import Image from "next/image";
import { MessageCircle, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger,
} from "@/components/ui/drawer";
import { whatsAppDraftUrl } from "@/lib/whatsapp";
import { formatProductPrice } from "../format-product-price";
import type { BoutiqueProduct } from "./boutique-product-card";

type EnquiryProduct = Pick<BoutiqueProduct, "title" | "image" | "price" | "priceUnit">;

const fieldClass = "mt-1 block w-full rounded-md border border-border bg-background px-3 py-2 text-base font-normal text-espresso focus:border-burgundy focus:outline-burgundy";
const textFields = ["Custom measurements", "Customization requirements", "Additional notes"] as const;

function EnquiryForm({ title, image, price, priceUnit }: EnquiryProduct) {
  const [draftUrl, setDraftUrl] = useState("");
  const imagePath = typeof image === "string" ? image : ("default" in image ? image.default.src : image.src);
  const displayPrice = formatProductPrice(price) + (priceUnit ? ` / ${priceUnit}` : "");
  const quantityLabel = priceUnit ? `Quantity (${priceUnit}s)` : "Quantity";

  function openDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const lines = [
      "Hello Anusri Collections, I'd like to enquire about this product.",
      "",
      `Product: ${title}`,
      `Price: ${displayPrice}`,
      `Image: ${new URL(imagePath, window.location.origin).href}`,
      "",
    ];
    for (const [label, value] of fields) {
      if (typeof value === "string" && value.trim()) lines.push(`${label}: ${value.trim()}`);
    }
    const url = whatsAppDraftUrl(lines.join("\n"));
    setDraftUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={openDraft} onChange={() => setDraftUrl("")} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
      <div className="mb-5 flex items-center gap-4 border-b border-border pb-5">
        <Image src={image} alt="" width={64} height={80} className="h-20 w-16 rounded-md object-cover" />
        <div>
          <p className="font-heading text-xl">{title}</p>
          <p className="mt-1 text-sm font-semibold text-burgundy">{displayPrice}</p>
        </div>
      </div>
      <div className="grid gap-4 text-sm font-medium sm:grid-cols-2">
        {["Preferred size", "Preferred color"].map(label => (
          <label key={label}>{label}<input name={label} maxLength={80} className={fieldClass} /></label>
        ))}
        <label className="sm:col-span-2">{quantityLabel} (required)
          <input name={quantityLabel} type="number" min={priceUnit ? "0.01" : "1"} step={priceUnit ? "0.01" : "1"} required defaultValue="1" className={fieldClass} />
        </label>
        {textFields.map(label => (
          <label key={label} className="sm:col-span-2">{label}
            <textarea name={label} rows={2} maxLength={500} className={fieldClass} />
          </label>
        ))}
      </div>
      <button type="submit" className="mt-5 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-burgundy px-4 py-3 font-semibold text-ivory hover:bg-espresso active:opacity-80">
        <MessageCircle aria-hidden="true" className="size-4" /> Enquire on WhatsApp
      </button>
      <p role="status" className="mt-2 text-center text-sm text-text-secondary">
        {draftUrl && <a href={draftUrl} target="_blank" rel="noopener noreferrer" className="underline">Open your WhatsApp draft again</a>}
      </p>
    </form>
  );
}

export function ProductEnquiry(product: EnquiryProduct) {
  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger aria-label={`Enquire on WhatsApp about ${product.title}`} className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-burgundy/40 bg-surface px-2 py-2 text-sm font-semibold text-burgundy transition-colors hover:border-burgundy hover:bg-burgundy hover:text-ivory">
        <MessageCircle aria-hidden="true" className="size-4 shrink-0" /> Enquire on WhatsApp
      </DrawerTrigger>
      <DrawerContent className="w-11/12! max-w-lg bg-surface font-body text-espresso data-[swipe-direction=right]:rounded-none">
        <header className="flex shrink-0 items-start justify-between gap-2 border-b border-border p-4 sm:p-6">
          <div>
            <DrawerTitle className="font-heading text-2xl">Customize your enquiry</DrawerTitle>
            <DrawerDescription className="mt-1">Add your preferences, then review and send your message in WhatsApp.</DrawerDescription>
          </div>
          <DrawerClose aria-label="Close enquiry" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-muted"><X aria-hidden="true" className="size-5" /></DrawerClose>
        </header>
        <EnquiryForm {...product} />
      </DrawerContent>
    </Drawer>
  );
}
