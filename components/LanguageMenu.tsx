import { Languages } from "@/components/Languages";
import { locale, PUBLISHED } from "@/lib/site";
import { AUTONYMS, ui } from "@/lib/ui";

/**
 * The page's language, and the same page in the others: the home's or, with `page`, the policy's or the support page's. Eleven
 * names do not fit a phone's width, so they open under the page's own.
 */
export function LanguageMenu({ page = "path", slug }: { page?: "path" | "privacy" | "support"; slug: string }) {
  const here = locale(slug);
  const words = ui(slug);
  return (
    <Languages>
      <summary aria-label={`${words.languages}: ${AUTONYMS[slug]}`}>
        {/* A globe, for who landed on a language they cannot read. */}
        <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M2.5 12h19M12 2.5c5.5 5.5 5.5 13.5 0 19M12 2.5c-5.5 5.5-5.5 13.5 0 19" />
        </svg>
        {AUTONYMS[slug]}
      </summary>
      <nav aria-label={words.languages}>
        {PUBLISHED.map((each) =>
          each === here ? (
            <span aria-current="page" key={each.slug} lang={each.htmlLang}>
              {AUTONYMS[each.slug]}
            </span>
          ) : (
            <a href={each[page]} hrefLang={each.hreflang} key={each.slug} lang={each.htmlLang}>
              {AUTONYMS[each.slug]}
            </a>
          ),
        )}
      </nav>
    </Languages>
  );
}
