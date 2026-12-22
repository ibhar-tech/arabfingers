import type { Metadata } from "next";
import NotFound from "../not-found";

/**
 * The error page for any unknown address under /en or /ar. worker/index.mjs sends
 * it with a 404 status.
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === "ar" ? "الصفحة غير موجودة" : "Page not found", robots: { index: false } };
}

export default NotFound;
