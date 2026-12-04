import getColors from "@/features/sarees/get-colors";
import getSareeCategories from "@/features/sarees/get-saree-categories";
import { catalogFilters, type CatalogFilterGroup } from "../catalog-filters";
import { CatalogFilters } from "./catalog-filter-controls";
import * as CatalogFilterMenu from "./catalog-filter-menu";

function UnavailableFilter({ title }: { title: string }) {
  return (
    <p className="px-4 py-2 text-sm text-muted-foreground">
      <strong>{title}</strong> — Temporarily unavailable
    </p>
  );
}

export async function SareeFilters() {
  const [
    { result: categories, success: categorySuccess },
    { result: colors, success: colorSuccess },
  ] = await Promise.all([getSareeCategories(), getColors()]);
  const groups: CatalogFilterGroup[] = [
    ...(categories.length > 0 ? [{
      title: "Saree Type",
      options: categories.map(({ id, name }) => ({
        id: `category:${id}`,
        label: name,
      })),
    }] : []),
    ...(colors.length > 0 ? [{
      title: "Color",
      options: colors.map(({ id, name, acf }) => ({
        id: `color:${id}`,
        label: name,
        swatch: acf.hex_code,
      })),
    }] : []),
    ...catalogFilters.sarees,
  ];
  const fields = (
    <>
      {!categorySuccess && <UnavailableFilter title="Saree Type" />}
      {!colorSuccess && <UnavailableFilter title="Color" />}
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
