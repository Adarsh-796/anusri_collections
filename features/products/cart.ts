"use client";

import { useSyncExternalStore } from "react";
import type { BoutiqueProduct } from "./components/boutique-product-card";

export type CartProduct = Omit<BoutiqueProduct, "image"> & { image: string };

interface CartLine {
  quantity: number;
  product?: CartProduct;
}

const itemKeyPrefix = "anusri:cart:v1:";
const listeners = new Set<() => void>();
const pendingChanges = new Map<string, CartLine | undefined>();
let snapshot: ReadonlyMap<string, CartLine> | undefined;

function updateLine(items: Map<string, CartLine>, id: string, line: CartLine | undefined) {
  if (line) items.set(id, line);
  else items.delete(id);
}

function readLine(value: string | null, id: string): CartLine | undefined {
  if (!value) return;
  try {
    const line = JSON.parse(value);
    // Older carts stored just the quantity. The drawer can resolve their local product IDs.
    if (Number.isSafeInteger(line) && line > 0) return { quantity: line };
    if (!Number.isSafeInteger(line?.quantity) || line.quantity < 1) return;
    const product = line.product;
    if (product?.id === id && typeof product.title === "string" &&
        typeof product.href === "string" && /^\/(sarees|dresses|fabrics)\/[^/\\]+$/.test(product.href) &&
        typeof product.image === "string" && typeof product.category === "string" &&
        (typeof product.price === "string" || Number.isFinite(product.price)) &&
        (product.color == null || typeof product.color === "string") &&
        (product.priceUnit == null || product.priceUnit === "meter")) {
      return { quantity: line.quantity, product };
    }
  } catch {
    // Ignore a damaged entry while keeping the rest of the cart available.
  }
}

function readStorage() {
  let items = new Map<string, CartLine>();
  try {
    const storage = window.localStorage;
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (key?.startsWith(itemKeyPrefix)) {
        const id = key.slice(itemKeyPrefix.length);
        updateLine(items, id, readLine(storage.getItem(key), id));
      }
    }
  } catch {
    items = new Map(snapshot);
  }

  for (const [id, line] of pendingChanges) updateLine(items, id, line);
  return items;
}

function getSnapshot() {
  return (snapshot ??= readStorage());
}

function handleStorage(event: StorageEvent) {
  if (event.key !== null && !event.key.startsWith(itemKeyPrefix)) return;

  snapshot = readStorage();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", handleStorage);
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", handleStorage);
      snapshot = undefined;
    }
  };
}

function getServerQuantity() {
  return 0;
}

function getItemCount() {
  let count = 0;
  for (const { quantity } of getSnapshot().values()) count += quantity;
  return count;
}

export function useCart() {
  return useSyncExternalStore(subscribe, getSnapshot, () => undefined);
}

export function useCartCount() {
  return useSyncExternalStore(subscribe, getItemCount, getServerQuantity);
}

export function changeCartQuantity(id: string, change: 1 | -1 | "remove" | "addIfMissing", product?: BoutiqueProduct) {
  const items = new Map(getSnapshot());
  const key = itemKeyPrefix + id;
  let current = items.get(id);

  if (change !== "remove" && !pendingChanges.has(id)) {
    try {
      current = readLine(window.localStorage.getItem(key), id);
    } catch {
      // Use the last in-memory quantity when storage is unavailable.
    }
  }

  const alreadyInCart = change === "addIfMissing" && current !== undefined;
  let quantity = current?.quantity ?? 0;
  if (change === "remove") quantity = 0;
  else if (change === "addIfMissing") quantity = current?.quantity ?? 1;
  else quantity = Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, quantity + change));
  let details = current?.product;
  if (product) {
    const { title, href, image, category, color, price, priceUnit } = product;
    const imageUrl = typeof image === "string" ? image : ("default" in image ? image.default.src : image.src);
    details = { id, title, href, image: imageUrl, category, color, price, priceUnit };
  }
  const line = quantity > 0 ? { quantity, product: details } : undefined;
  try {
    if (!line) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, details ? JSON.stringify(line) : String(quantity));
    pendingChanges.delete(id);
  } catch {
    pendingChanges.set(id, line);
  }

  updateLine(items, id, line);
  snapshot = items;
  listeners.forEach((listener) => listener());
  return !alreadyInCart;
}
