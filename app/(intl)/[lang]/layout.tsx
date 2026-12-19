import type { ReactNode } from "react";
import { rubik } from "@/lib/font";
import { locale, PUBLISHED } from "@/lib/site";
import "../../site.css";

export const viewport = { themeColor: "#131924" };

/** Only the published languages get a page; any other path under the site is a 404 or a static file. */
export const dynamicParams = false;

export function generateStaticParams() {
  return PUBLISHED.filter((each) => each.path !== "/").map((each) => ({ lang: each.slug }));
}

export default async function LanguageLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return (
    <html className={rubik.variable} lang={locale(lang).htmlLang}>
      <body>{children}</body>
    </html>
  );
}
