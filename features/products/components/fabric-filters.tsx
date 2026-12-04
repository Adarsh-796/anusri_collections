import { decodeHTMLStrict } from "entities/decode";
import getMaterials from "@/features/fabrics/get-materials";
import { catalogFilters, type CatalogFilterGroup } from "../catalog-filters";
import { CatalogFilters } from "./catalog-filter-controls";
import * as CatalogFilterMenu from "./catalog-filter-menu";

export async function FabricFilters() {
  const materials = await getMaterials();
  const groups: CatalogFilterGroup[] = [];
  if (materials.success && materials.result.length > 0) {
    groups.push({
      title: "Fabrics Type",
      options: materials.result.map(({ id, name }) => ({
        id: `material:${id}`,
        label: decodeHTMLStrict(name),
      })),
    });
  }
  groups.push(...catalogFilters.fabrics);
  const fields = (
    <>
      {!materials.success && (
        <p className="px-4 py-2 text-sm text-muted-foreground">
          <strong>Fabrics Type</strong> — Temporarily unavailable
        </p>
      )}
      <CatalogFilterMenu.Fields groups={groups} />
    </>
  );
  return (
    <CatalogFilters>
      <CatalogFilterMenu.Sidebar>{fields}</CatalogFilterMenu.Sidebar>
      <CatalogFilterMenu.Drawer>{fields}</CatalogFilterMenu.Drawer>
    </CatalogFilters>
  );
}
