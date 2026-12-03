"use client";

import { catchError } from "next/error";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const CatalogResultsErrorBoundary = catchError(({ collection }: { collection: string }, { retry }) => (
  <section aria-label={`${collection} results`} className="space-y-3 border border-border bg-surface p-5">
    <p role="alert">We couldn’t load the {collection} on this page.</p>
    <Button type="button" onClick={retry}>Try again</Button>
    <Link href={`/${collection}`} className="ml-4 text-link underline">Go to the first page</Link>
  </section>
));
