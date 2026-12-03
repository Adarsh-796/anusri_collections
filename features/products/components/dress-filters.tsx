import { getColors, getDressCategories, getMaterials } from "@/lib/get-taxonomy-terms";
import { catalogFilters, type CatalogFilterGroup } from "../catalog-filters";
import { CatalogFilters } from "./catalog-filter-controls";
import * as CatalogFilterMenu from "./catalog-filter-menu";

export async function DressFilters() {
  const [categories, colors, materials] = await Promise.all([
    getDressCategories(),
    getColors(),
    getMaterials(),
  ]);
  const groups: CatalogFilterGroup[] = [];
  if (categories.length > 0) {
    groups.push({
      title: "Dress Type",
      options: categories.map(({ id, name }) => ({ id: `category:${id}`, label: name })),
    });
  }
  if (colors.length > 0) {
    groups.push({
      title: "Color",
      options: colors.map(({ id, name }) => ({ id: `color:${id}`, label: name })),
    });
  }
  if (materials.length > 0) {
    groups.push({
      title: "Material",
      options: materials.map(({ id, name }) => ({ id: `material:${id}`, label: name })),
    });
  }
  groups.push(...catalogFilters.dresses);
  const fields = <CatalogFilterMenu.Fields groups={groups} />;

  return (
    <CatalogFilters>
      <CatalogFilterMenu.Sidebar>{fields}</CatalogFilterMenu.Sidebar>
      <CatalogFilterMenu.Drawer>{fields}</CatalogFilterMenu.Drawer>
    </CatalogFilters>
  );
}
