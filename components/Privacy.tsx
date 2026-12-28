import { Footer } from "@/components/Footer";
import { LanguageMenu } from "@/components/LanguageMenu";
import { Logo } from "@/components/Logo";
import { Paragraph } from "@/components/Paragraph";
import { locale, policy } from "@/lib/site";

/** The privacy policy, which the game opens in the player's language; the logo leads to the home in the same one. */
export function Privacy({ slug }: { slug: string }) {
  const { date, paragraphs, title } = policy(slug);
  return (
    <>
      <header className="bar">
        <a href={locale(slug).path}>
          <Logo sizes="150px" />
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
