import type { ReactNode } from "react";
import { rubik } from "@/lib/font";
import "../site.css";

export const viewport = { themeColor: "#0e121a" };

/** The English page lives at the root, as the English privacy policy does. */
export default function EnglishLayout({ children }: { children: ReactNode }) {
  return (
    <html className={rubik.variable} lang="en">
      <body>{children}</body>
    </html>
  );
}
