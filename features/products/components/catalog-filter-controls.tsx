"use client";

import { Suspense, type ReactNode } from "react";
import { useCatalogControls } from "./use-catalog-controls";
import { FilterMenuProvider } from "@/contexts/filter-context/filter-menu-provider";

export function CatalogFilters({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p role="status" className="p-3 text-sm">Loading filters…</p>}>
      <UrlFilterMenu>{children}</UrlFilterMenu>
    </Suspense>
  );
}

function UrlFilterMenu({ children }: { children: ReactNode }) {
  const { controls: { filter: selected }, setControls } = useCatalogControls();

  function toggleFilter(id: string) {
    void setControls(({ filter: current }) => {
      const next = current.includes(id)
        ? current.filter((option) => option !== id)
        : [...current, id];
      return { filter: next.length ? next : null, page: 1 };
    });
  }

  return (
    <FilterMenuProvider
      selected={selected}
      onToggle={toggleFilter}
      onClear={() => void setControls({ filter: null, page: 1 })}
    >
      {children}
    </FilterMenuProvider>
  );
}
