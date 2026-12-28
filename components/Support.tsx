import { Footer } from "@/components/Footer";
import { LanguageMenu } from "@/components/LanguageMenu";
import { Logo } from "@/components/Logo";
import { Paragraph } from "@/components/Paragraph";
import { locale, support } from "@/lib/site";

/** The support page, the address the App Store shows; the logo leads to the home in the same language. */
export function Support({ slug }: { slug: string }) {
  const { paragraphs, title } = support(slug);
  return (
    <>
      <header className="bar">
        <a href={locale(slug).path}>
          <Logo sizes="150px" />
        </a>
        <LanguageMenu page="support" slug={slug} />
      </header>
      <div className="rail" />
      <main className="policy">
        <h1>{title}</h1>
        {paragraphs.map((text) => (
          <Paragraph key={text} text={text} />
        ))}
      </main>
      <Footer slug={slug} />
    </>
  );
}
