const SITE_URL = "https://www.zyroncnc.com";

export const SMALL_ELECTRIC_PRODUCT_DATA_SLUG = "compact-electric-shearing-machine";
export const SMALL_ELECTRIC_PRODUCT_PUBLIC_SLUG = "small-electric-shearing-machine";

const publicSlugByDataSlug: Readonly<Record<string, string>> = {
  [SMALL_ELECTRIC_PRODUCT_DATA_SLUG]: SMALL_ELECTRIC_PRODUCT_PUBLIC_SLUG,
};

const dataSlugByPublicSlug: Readonly<Record<string, string>> = {
  [SMALL_ELECTRIC_PRODUCT_PUBLIC_SLUG]: SMALL_ELECTRIC_PRODUCT_DATA_SLUG,
};

export function productDataSlugForPublicSlug(slug: string) {
  return dataSlugByPublicSlug[slug] ?? slug;
}

export function productPublicSlug(slug: string) {
  return publicSlugByDataSlug[slug] ?? slug;
}

export function productPublicPath(slug: string) {
  return `/products/${productPublicSlug(slug)}`;
}

export function productPublicUrl(slug: string) {
  return `${SITE_URL}${productPublicPath(slug)}`;
}

export function normalizeProductHref(href: string) {
  const legacyPath = productPublicPath(SMALL_ELECTRIC_PRODUCT_DATA_SLUG).replace(
    SMALL_ELECTRIC_PRODUCT_PUBLIC_SLUG,
    SMALL_ELECTRIC_PRODUCT_DATA_SLUG,
  );
  if (href === legacyPath) return productPublicPath(SMALL_ELECTRIC_PRODUCT_DATA_SLUG);
  if (href.startsWith(`${legacyPath}?`) || href.startsWith(`${legacyPath}#`)) {
    return `${productPublicPath(SMALL_ELECTRIC_PRODUCT_DATA_SLUG)}${href.slice(legacyPath.length)}`;
  }
  return href;
}
