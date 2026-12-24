import type { Product, ProductCategory } from "@/data/products";
import { productCategories, products } from "@/data/products";
import type { NavigationSnapshot } from "@/lib/navigation/schema";
import { DEFAULT_NAVIGATION } from "@/lib/navigation/default-navigation";
import { buildMachinesMenuView, hydrateMachinesNavigation, type MachinesMenuView } from "@/lib/navigation/machines-menu";
import { hydrateNewsNavigation } from "@/lib/navigation/news-navigation";
import { listPublishedCategories } from "@/lib/repositories/category-repository";
import { resolvePublicNavigation } from "@/lib/repositories/navigation-repository";
import { buildPublicCatalogueView } from "@/lib/repositories/public-catalogue-view";

export type SiteNavigationView = {
  navigation: NavigationSnapshot;
  categories: ProductCategory[];
  products: Product[];
  machinesMenu: MachinesMenuView;
};

export async function getSiteNavigationView(): Promise<SiteNavigationView> {
  const localApplicationsPreview = process.env.NODE_ENV !== "production" && process.env.APPLICATIONS_LOCAL_PREVIEW === "1";
  let publishedNavigation: NavigationSnapshot;
  let publishedCategories: Awaited<ReturnType<typeof listPublishedCategories>>;
  try {
    [publishedNavigation, publishedCategories] = await Promise.all([
      resolvePublicNavigation(),
      listPublishedCategories(),
    ]);
  } catch (error) {
    if (!localApplicationsPreview) throw error;
    publishedNavigation = DEFAULT_NAVIGATION;
    publishedCategories = [];
  }
  const navigation = hydrateNewsNavigation(hydrateMachinesNavigation(publishedNavigation));

  if (publishedCategories.length === 0) {
    return { navigation, categories: productCategories, products, machinesMenu: buildMachinesMenuView(navigation.machines, productCategories, products) };
  }

  const catalogue = buildPublicCatalogueView(publishedCategories);
  return { navigation, ...catalogue, machinesMenu: buildMachinesMenuView(navigation.machines, catalogue.categories, catalogue.products) };
}
