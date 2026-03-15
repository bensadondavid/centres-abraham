import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://centres-abraham.fr/sitemap.xml",
    host: "https://centres-abraham.fr",
  }
}