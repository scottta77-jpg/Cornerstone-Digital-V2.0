import type { MetadataRoute } from "next";
import worksData from "@/data/works.json";
import servicesData from "@/data/services.json";
import blogData from "@/data/blog.json";

const BASE = "https://visuvate.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const core: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/works`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/services`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/templates`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/about-us`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/contact`, changeFrequency: "yearly", priority: 0.7 },
    { url: `${BASE}/privacy-policy`, changeFrequency: "yearly", priority: 0.2 },
    {
      url: `${BASE}/terms-and-conditions`,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  const works: MetadataRoute.Sitemap = worksData.map((w) => ({
    url: `${BASE}/works/${w.slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const services: MetadataRoute.Sitemap = servicesData.map((s) => ({
    url: `${BASE}/services/${s.slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const cats: MetadataRoute.Sitemap = blogData.categories.map((c) => ({
    url: `${BASE}/blog/category/${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const posts: MetadataRoute.Sitemap = blogData.posts.map((p) => ({
    url: `${BASE}/blog/${p.slug}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...core, ...works, ...services, ...cats, ...posts];
}

