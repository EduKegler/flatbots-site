import { Kegler } from "@/components/Kegler";
import { ENGLISH_ONLY, locale } from "@/lib/site";
import { COMPANY, EMAIL, ui } from "@/lib/ui";

/**
 * Under every page, in its language: the policy, who to write to and who makes the game. With `guide`, the English home's,
 * it also leads to the page about games like Nodebuster, which no other page of the site names.
 */
export function Footer({ guide = false, slug }: { guide?: boolean; slug: string }) {
  const words = ui(slug);
  return (
    <footer>
      <p>
        <a href={locale(slug).privacy}>{words.privacy}</a> · {words.contact}: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </p>
      {guide && (
        <p>
          <a href={ENGLISH_ONLY[0]}>Games like Nodebuster on Android</a>
        </p>
      )}
      <Kegler />
      <p>
        © 2026 {COMPANY}. {words.trademark}
      </p>
    </footer>
  );
}
