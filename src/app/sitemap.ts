import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content/get-content";
import { siteUrl } from "@/lib/content/helpers";
import { projectPath, projectViews } from "@/lib/content/project-view";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { content } = await getContent();
  return [
    {
      url: siteUrl,
      lastModified: new Date("2026-12-29"),
      changeFrequency: "monthly",
      priority: 1,
      images: [`${siteUrl}/souvik.webp`],
    },
    ...projectViews(content).map((p) => ({
      url: `${siteUrl}${projectPath(p)}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
