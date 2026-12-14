import { listing, locale, playUrl, PUBLISHED } from "@/lib/site";
import { structuredData } from "@/lib/metadata";
import { AUTONYMS, COMPANY, EMAIL, ui } from "@/lib/ui";

/** The official Google Play badge, in the page's language. Its picture carries transparent margins of its own. */
function PlayBadge({ slug }: { slug: string }) {
  const here = locale(slug);
  return (
    <a className="badge" href={playUrl(here)}>
      <img alt={ui(slug).badge} height={250} src={`/media/badges/${here.badge}.png`} width={646} />
    </a>
  );
}

function Calls({ slug }: { slug: string }) {
  return (
    <div className="calls">
      <PlayBadge slug={slug} />
      <a className="demo" href="/play/">
        {ui(slug).playDemo}
      </a>
    </div>
  );
}

/**
 * A language's page: the store's name and short description over the feature graphic, the Play badge and the demo
 * first, then the trailer and the captioned screenshots, the store's full description and the badge again. Nothing of
 * the game itself loads here: the demo is its own page.
 */
export function Landing({ slug }: { slug: string }) {
  const here = locale(slug);
  const words = ui(slug);
  const { blocks, name, shots, short, video } = listing(slug);
  const subtitle = name.replace(/^Flatbots\s*[:：]\s*/u, "");
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: structuredData(slug) }} type="application/ld+json" />
      <header className="hero">
        {PUBLISHED.length > 1 && (
          <nav aria-label={words.languages} className="languages">
            {PUBLISHED.map((each) =>
              each === here ? (
                <span aria-current="page" key={each.slug} lang={each.htmlLang}>
                  {AUTONYMS[each.slug]}
                </span>
              ) : (
                <a href={each.path} hrefLang={each.hreflang} key={each.slug} lang={each.htmlLang}>
                  {AUTONYMS[each.slug]}
                </a>
              ),
            )}
          </nav>
        )}
        <div className="hero__art" />
        <div className="hero__body">
          <h1>
            <img alt="Flatbots" className="logo" height={246} src="/media/logo.webp" width={560} />
            <span className="subtitle">{subtitle}</span>
          </h1>
          <p className="short">{short}</p>
          <Calls slug={slug} />
        </div>
      </header>
      <main>
        {/* A focus stop, so the arrow keys scroll the gallery: Safari makes none for a scrolling box. */}
        <section aria-label={words.screenshots} className="shots" tabIndex={0}>
          <video
            aria-label={words.trailer}
            controls
            height={960}
            playsInline
            poster={video.poster}
            preload="none"
            src={video.src}
            width={540}
          />
          {shots.map((shot) => (
            <img alt={shot.alt} decoding="async" height={960} key={shot.src} loading="lazy" src={shot.src} width={540} />
          ))}
        </section>
        <article className="about">
          {blocks.map((block, index) => (
            <section key={index}>
              {block.heading && <h2>{block.heading}</h2>}
              {block.paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {block.items.length > 0 && (
                <ul>
                  {block.items.map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
        <Calls slug={slug} />
      </main>
      <footer>
        <p>
          <a href={here.privacy}>{words.privacy}</a> · {words.contact}: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
        <p>
          © 2026 {COMPANY}. {words.trademark}
        </p>
      </footer>
    </>
  );
}
