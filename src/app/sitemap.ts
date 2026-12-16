import type { MetadataRoute } from "next";
import { isIndexable, pagePaths, siteUrl } from "@/config/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return pagePaths.filter(isIndexable).map((path) => ({ url: new URL(path, siteUrl).href }));
}
