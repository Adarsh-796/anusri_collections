import { cacheTag } from "next/cache";
import { fetchWordPressJson } from "./fetch-wordpress-json";
import { SAREES_ENDPOINT } from "./secrets";

type ImageId = number | null | false | "";

export interface WordPressSaree {
  id: number;
  slug: string;
  title: { rendered: string };
  content: { rendered: string };
  "saree-categories": number[];
  colors: number[];
  acf: {
    price: number | string;
    primary_image: ImageId;
    image_2?: ImageId;
    image_3?: ImageId;
    image_4?: ImageId;
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRenderedText(value: unknown) {
  return isRecord(value) && typeof value.rendered === "string";
}

function isTermList(value: unknown) {
  return Array.isArray(value) && value.every(Number.isInteger);
}

function isImageId(value: unknown) {
  return value === null || value === false || value === "" || Number.isInteger(value);
}

function isSaree(value: unknown): value is WordPressSaree {
  if (!isRecord(value) || !isRecord(value.acf)) return false;
  const { acf } = value;

  return (
    Number.isInteger(value.id) &&
    typeof value.slug === "string" &&
    isRenderedText(value.title) &&
    isRenderedText(value.content) &&
    isTermList(value["saree-categories"]) &&
    isTermList(value.colors) &&
    (typeof acf.price === "number" || typeof acf.price === "string") &&
    isImageId(acf.primary_image) &&
    [acf.image_2, acf.image_3, acf.image_4].every(
      (image) => image === undefined || isImageId(image),
    )
  );
}

export async function getSarees(): Promise<WordPressSaree[]> {
  "use cache";
  cacheTag("sarees");

  const url = new URL(SAREES_ENDPOINT);
  url.searchParams.set("per_page", "100");
  url.searchParams.set("_fields", "id,slug,title,content,saree-categories,colors,acf");
  const sarees = await fetchWordPressJson(url);

  if (!Array.isArray(sarees) || !sarees.every(isSaree)) {
    throw new Error("Unexpected sarees response from WordPress");
  }
  return sarees;
}
