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
  const groups: CatalogFilterGroup[] = [
    {
      title: "Dress Type",
      options: categories.map(({ id, name }) => ({ id: `category:${id}`, label: name })),
    },
    {
      title: "Color",
      options: colors.map(({ id, name }) => ({ id: `color:${id}`, label: name })),
    },
    {
      title: "Material",
      options: materials.map(({ id, name }) => ({ id: `material:${id}`, label: name })),
    },
    ...catalogFilters.dresses,
  ];
  const fields = <CatalogFilterMenu.Fields groups={groups} />;

  return (
    <CatalogFilters>
      <CatalogFilterMenu.Sidebar>{fields}</CatalogFilterMenu.Sidebar>
      <CatalogFilterMenu.Drawer>{fields}</CatalogFilterMenu.Drawer>
    </CatalogFilters>
  );
}
