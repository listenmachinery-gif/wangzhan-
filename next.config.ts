import type { NextConfig } from "next";
import { legacyProductRedirects } from "./data/products";
import { staticAssetRedirects } from "./data/static-asset-redirects";
import { jh25SampleRewrites } from "./data/jh25-sample-rewrites";
import { retiredProductPaths } from "./data/retired-products";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
    deviceSizes: [360, 390, 640, 768, 1024, 1280, 1440, 1920],
    imageSizes: [32, 48, 64, 96, 128, 256, 384],
  },
  async rewrites() {
    return [...jh25SampleRewrites, ...retiredProductPaths.map(source => ({ source, destination: "/product-gone" }))];
  },
  async redirects() {
    return [
      ...staticAssetRedirects,
      ...legacyProductRedirects,
      {
        source: "/products/compact-electric-shearing-machine",
        destination: "/products/small-electric-shearing-machine",
        permanent: true,
      },
      {
        source: "/categories/shearing-machines",
        destination: "/products/series/shearing-machines",
        permanent: true,
      },
      {
        source: "/products/round-duct-seam-closing-machine",
        destination: "/products/series/round-duct-production",
        permanent: true,
      },
      {
        source: "/products/hydraulic-punch-press",
        destination: "/products/series/press-machines",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
