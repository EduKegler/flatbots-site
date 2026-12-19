"use client";

import type { ReactNode } from "react";
import { tagPlayLink } from "@/lib/play-link";

/** Where a visitor came from, when it is one of the places worth telling apart: a site's address or an Android app's. */
const KNOWN = /(?:^|\.)(reddit|google|itch|youtube|bing|duckduckgo)\./u;

/**
 * The link to Google Play. A visitor who came to the site from one of the places above takes its name along as the
 * link's campaign, in place of the page's language: the Play Console then tells Reddit's installs from Google's, where
 * it only said "site" (Eduardo, 2026-12-19). The address is read at the tap and kept nowhere.
 */
export function PlayLink({ children, href }: { children: ReactNode; href: string }) {
  return (
    <a
      className="badge"
      href={href}
      onClick={({ currentTarget }) => {
        const from = KNOWN.exec(document.referrer.split("/")[2] ?? "")?.[1];
        if (from) {
          const url = new URL(href);
          tagPlayLink(url, from);
          currentTarget.href = url.toString();
        }
      }}
    >
      {children}
    </a>
  );
}
