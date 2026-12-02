import { createFileRoute } from "@tanstack/react-router";
import { careerArticles, careerCategories } from "@/data/career-hub";
import { careerServices } from "@/data/services";
import { listPublishedJobs } from "@/lib/jobs/repository.server";

const siteUrl = "https://gethired.bermudaappstudios.online";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const jobs = await listPublishedJobs();
        const paths = [
          "/",
          "/services",
          "/career-hub",
          "/categories",
          "/about",
          "/contact",
          "/privacy-policy",
          "/terms-and-conditions",
          ...careerServices.map((service) => `/services/${service.slug}`),
          ...careerCategories.map((category) => `/career-hub/${category.slug}`),
          ...careerArticles
            .filter((article) => article.status === "published")
            .map((article) => `/career-hub/${article.slug}`),
          ...jobs.map((job) => `/jobs/${encodeURIComponent(job.slug || job.id)}`),
        ];
        const uniquePaths = [...new Set(paths)];
        const entries = uniquePaths
          .map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`)
          .join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=300, s-maxage=300",
          },
        });
      },
    },
  },
});
