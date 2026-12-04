"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

export interface GalleryImage {
  id: string;
  src: ImageProps["src"];
  alt?: string;
}

export function ProductGallery({ images, title }: {
  images: readonly GalleryImage[];
  title: string;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = Math.max(0, images.findIndex(({ id }) => id === selectedId));
  if (!images.length) return null;

  return (
    <div className="grid min-w-0 content-start gap-3 sm:grid-cols-[auto_1fr]">
      <div role="group" aria-label="Product images" className="order-2 flex gap-3 sm:order-first sm:flex-col">
        {images.map(({ id, src }, index) => (
          <button
            key={id}
            type="button"
            aria-label={`Show image ${index + 1} of ${title}`}
            aria-pressed={selected === index}
            onClick={() => setSelectedId(id)}
            className="relative aspect-4/5 w-14 cursor-pointer overflow-hidden rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 aria-pressed:ring-2 aria-pressed:ring-burgundy lg:w-18"
          >
            <Image src={src} alt="" fill sizes="auto" className="object-cover" />
          </button>
        ))}
      </div>
      <div className="relative aspect-4/5 overflow-hidden rounded-xl bg-muted">
        <Image
          src={images[selected].src}
          alt={images[selected].alt || `${title}, image ${selected + 1}`}
          fill
          sizes="(min-width: 96rem) 38rem, (min-width: 64rem) calc(50vw - clamp(1rem, 4vw, 3rem) - 7rem), (min-width: 48rem) calc(46vw - 5.25rem), (min-width: 40rem) calc(92vw - 4.25rem), calc(100vw - max(2rem, 8vw))"
          loading="eager"
          className="object-cover"
        />
      </div>
    </div>
  );
}
