import { listing, locale, playUrl, PUBLISHED } from "@/lib/site";
import { structuredData } from "@/lib/metadata";
import { Languages } from "@/components/Languages";
import { Trailer } from "@/components/Trailer";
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

/** The art's drawn width: the phone's, and at most its own 1024 on a wider screen, where it shrinks (site.css). */
const HERO_SIZES = "(min-width: 600px) min(1024px, 100vw), 100vw";

/** A screenshot's drawn width: 62% of a phone, at most 240, and a seventh of the row on a wide screen (site.css). */
const SHOT_SIZES = "(min-width: 1200px) min(240px, calc((100vw - 112px) / 7)), min(62vw, 240px)";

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
        {/* Eleven names do not fit a phone's width, so they open under the page's own. */}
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
                <a href={each.path} hrefLang={each.hreflang} key={each.slug} lang={each.htmlLang}>
                  {AUTONYMS[each.slug]}
                </a>
              ),
            )}
          </nav>
        </Languages>
        {/* The page's largest paint on a phone, so it is an image the browser finds in the page and fetches first. */}
        <div className="hero__art">
          <img
            alt=""
            fetchPriority="high"
            height={500}
            sizes={HERO_SIZES}
            src="/media/hero.webp"
            srcSet="/media/hero-512.webp 512w, /media/hero-768.webp 768w, /media/hero.webp 1024w"
            width={1024}
          />
        </div>
        <div className="hero__body">
          <h1>
            <img
              alt="Flatbots"
              className="logo"
              height={246}
              sizes="min(320px, 80vw)"
              src="/media/logo.webp"
              srcSet="/media/logo-320.webp 320w, /media/logo.webp 560w"
              width={560}
            />
            <span className="subtitle">{subtitle}</span>
          </h1>
          <p className="short">{short}</p>
          <Calls slug={slug} />
        </div>
      </header>
      <main>
        {/* A focus stop, so the arrow keys scroll the gallery: Safari makes none for a scrolling box. */}
        <section aria-label={words.screenshots} className="shots" tabIndex={0}>
          <Trailer label={words.trailer} play={words.playTrailer} poster={video.poster} src={video.src} />
          {shots.map((shot) => (
            <img
              alt={shot.alt}
              decoding="async"
              height={960}
              key={shot.src}
              loading="lazy"
              sizes={SHOT_SIZES}
              src={shot.src}
              srcSet={shot.srcSet}
              width={540}
            />
          ))}
        </section>
        <article className="about">
          <h2 className="about__title">{words.about}</h2>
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
