import getMaterials from "@/features/fabrics/get-materials";
import getColors from "@/features/sarees/get-colors";
import { catalogFilters, type CatalogFilterGroup } from "../catalog-filters";
import { CatalogFilters } from "./catalog-filter-controls";
import * as CatalogFilterMenu from "./catalog-filter-menu";

export async function FabricFilters() {
  const [materials, colors] = await Promise.all([getMaterials(), getColors()]);
  const groups: CatalogFilterGroup[] = [
    ...(materials.result.length > 0 ? [{
      title: "Fabrics Type",
      options: materials.result.map(({ id, name }) => ({
        id: `material:${id}`,
        label: name,
      })),
    }] : []),
    ...(colors.result.length ? [{
      title: "Color",
      options: colors.result.map(({ id, name, acf }) => ({
        id: `color:${id}`, label: name, swatch: acf.hex_code,
      })),
    }] : []),
    ...catalogFilters.fabrics,
  ];
  const fields = (
    <>
      {!materials.success && (
        <p className="px-4 py-2 text-sm text-muted-foreground">
          <strong>Fabrics Type</strong> — Temporarily unavailable
        </p>
      )}
      {!colors.success && (
        <p className="px-4 py-2 text-sm text-muted-foreground">
          <strong>Color</strong> — Temporarily unavailable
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
