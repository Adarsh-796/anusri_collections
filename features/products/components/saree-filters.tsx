import { getColors, getSareeCategories } from "@/lib/get-taxonomy-terms";
import { catalogFilters, type CatalogFilterGroup } from "../catalog-filters";
import { CatalogFilters } from "./catalog-filter-controls";
import * as CatalogFilterMenu from "./catalog-filter-menu";

export async function SareeFilters() {
  const [categories, colors] = await Promise.all([getSareeCategories(), getColors()]);
  const groups: CatalogFilterGroup[] = [
    {
      title: "Saree Type",
      options: categories.map(({ id, name }) => ({ id: `category:${id}`, label: name })),
    },
    {
      title: "Color",
      options: colors.map(({ id, name }) => ({ id: `color:${id}`, label: name })),
    },
    ...catalogFilters.sarees,
  ];
  const fields = <CatalogFilterMenu.Fields groups={groups} />;

  return (
    <CatalogFilters>
      <CatalogFilterMenu.Sidebar>{fields}</CatalogFilterMenu.Sidebar>
      <CatalogFilterMenu.Drawer>{fields}</CatalogFilterMenu.Drawer>
    </CatalogFilters>
  );
}
