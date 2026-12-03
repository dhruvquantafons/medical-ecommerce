import type { MetadataRoute } from "next";

const BASE_URL = "https://www.syncytiumhealth.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/api",
        "/account",
        "/cart",
        "/checkout",
        "/order-success",
        "/login",
        "/signup",
        "/forgot-password",
        "/reset-password",
        "/mr",
        "/search",
      ],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}

