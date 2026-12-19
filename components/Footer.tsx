import { locale } from "@/lib/site";
import { COMPANY, EMAIL, ui } from "@/lib/ui";

/** Under every page, in its language: the policy, who to write to and who makes the game. */
export function Footer({ slug }: { slug: string }) {
  const words = ui(slug);
  return (
    <footer>
      <p>
        <a href={locale(slug).privacy}>{words.privacy}</a> · {words.contact}: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </p>
      <p>
        © 2026 {COMPANY}. {words.trademark}
      </p>
    </footer>
  );
}
