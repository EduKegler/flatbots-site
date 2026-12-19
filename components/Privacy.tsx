import { Footer } from "@/components/Footer";
import { LanguageMenu } from "@/components/LanguageMenu";
import { locale, policy } from "@/lib/site";
import { EMAIL } from "@/lib/ui";

/** A paragraph's bold opening words, and the address as a link. */
function Paragraph({ text }: { text: string }) {
  const [, lead, rest] = /^(?:\*\*(.+?)\*\*)?(.*)$/su.exec(text) ?? [];
  const [before, after] = rest.split(EMAIL);
  return (
    <p>
      {lead && <strong>{lead}</strong>}
      {before}
      {after !== undefined && (
        <>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          {after}
        </>
      )}
    </p>
  );
}

/** The privacy policy, which the game opens in the player's language; the logo leads to the home in the same one. */
export function Privacy({ slug }: { slug: string }) {
  const { date, paragraphs, title } = policy(slug);
  return (
    <>
      <header className="bar">
        <a href={locale(slug).path}>
          <img alt="Flatbots" height={246} sizes="150px" src="/media/logo.webp" srcSet="/media/logo-320.webp 320w, /media/logo.webp 560w" width={560} />
        </a>
        <LanguageMenu page="privacy" slug={slug} />
      </header>
      <div className="rail" />
      <main className="policy">
        <h1>{title}</h1>
        <p className="policy__date">{date}</p>
        {paragraphs.map((text) => (
          <Paragraph key={text} text={text} />
        ))}
      </main>
      <Footer slug={slug} />
    </>
  );
}
