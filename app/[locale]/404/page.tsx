import type { Metadata } from "next";
import NotFound from "../not-found";

/**
 * The error page Cloudflare shows for any unknown address under /en or /ar: it
 * answers with the nearest 404.html and a 404 status (wrangler.jsonc).
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === "ar" ? "الصفحة غير موجودة" : "Page not found", robots: { index: false } };
}

export default NotFound;
