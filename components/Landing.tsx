import { listing, locale, playUrl } from "@/lib/site";
import { structuredData } from "@/lib/metadata";
import { Footer } from "@/components/Footer";
import { LanguageMenu } from "@/components/LanguageMenu";
import { Logo } from "@/components/Logo";
import { PlayLink } from "@/components/PlayLink";
import { Trailer } from "@/components/Trailer";
import { questions } from "@/lib/questions";
import { ui } from "@/lib/ui";

/** The official Google Play badge, in the page's language, and the demo beside it, or under it on a phone. */
function Calls({ slug }: { slug: string }) {
  const here = locale(slug);
  const words = ui(slug);
  return (
    <div className="calls">
      <PlayLink href={playUrl(here)}>
        <img alt={words.badge} height={250} src={`/media/badges/${here.badge}.png`} width={646} />
      </PlayLink>
      <a className="demo" href="/play/">
        <svg aria-hidden="true" viewBox="0 0 20 20">
          <path d="M4 2Q4 0 6 1L18 9Q19 10 18 11L6 19Q4 20 4 18Z" />
        </svg>
        <span>{words.playDemo}</span>
      </a>
    </div>
  );
}

/** One of the art's sizes, as a srcset. */
const art = (name: string, widths: number[]) => widths.map((width) => `/media/hero/${name}-${width}.avif ${width}w`).join(", ");

/**
 * A screenshot's drawn width: a seventh of the row, or the tablet's and the phone's tile (site.css). The phone's is 40vw,
 * told as 36 so that PageSpeed's phone takes the 270 wide ones: 7% short of sharp there, and half the bytes of the 432.
 */
const SHOT_SIZES = "(min-width: 981px) min(13vw, 200px), (min-width: 531px) min(36vw, 204px), 36vw";

/** The frame of a real run over each headed part of the store's description, in its order (public/media/scenes/). */
const SCENES = ["chain", "modules", "first"];

/** The store's description in the parts the page gives a place of their own. */
function parts(slug: string) {
  const { blocks } = listing(slug);
  const features = blocks.filter((block) => block.heading);
  const offer = blocks.at(-1)?.paragraphs.join(" ") ?? "";
  // "Play the first two milestones free.", the offer's first sentence, which the badge at the top needs beside it.
  const trial = /^.+?[.。]/u.exec(offer)?.[0];
  const [claim, how] = blocks.map((block) => block.paragraphs.join(" "));
  if (features.length !== SCENES.length || blocks.length !== features.length + 3 || !trial) {
    throw new Error(`${slug}'s store description changed shape: give its new parts a place in components/Landing.tsx`);
  }
  return { claim, features, how, offer, trial };
}

/**
 * A language's page: the store's name and short description on a steel plate beside the game's main art, with the Play
 * badge and the demo first, then the trailer and the captioned screenshots, the store's full description, the questions
 * people ask and the badge again. Nothing of the game itself loads here: the demo is its own page. The design is of
 * 2026-12-19.
 */
export function Landing({ slug }: { slug: string }) {
  const here = locale(slug);
  const words = ui(slug);
  const { name, shots, short, video } = listing(slug);
  const asked = questions(slug);
  const { claim, features, how, offer, trial } = parts(slug);
  const subtitle = name.replace(/^Flatbots\s*[:：]\s*/u, "");
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: structuredData(slug) }} type="application/ld+json" />
      <header className="hero">
        <LanguageMenu slug={slug} />
        {/* The page's largest paint, so it is an image the browser finds in the page and fetches first. */}
        <picture className="hero__art">
          <source
            media="(max-width: 860px) and (orientation: portrait), (max-width: 530px)"
            sizes="100vw"
            srcSet={art("press-phone", [512, 768, 1000])}
            type="image/avif"
          />
          <source sizes="max(54vw, 536px)" srcSet={art("press", [768, 1000, 1254])} type="image/avif" />
          <img alt="" fetchPriority="high" height={1000} src="/media/hero/press.webp" width={1000} />
        </picture>
        <div className="hero__body">
          <h1>
            <Logo className="logo" sizes="(max-width: 860px) min(65vw, 362px), min(32vw, 580px)" />
            <span className="subtitle">{subtitle}</span>
          </h1>
          <p className="short">{short}</p>
          <Calls slug={slug} />
          <p className="trial">{trial}</p>
        </div>
      </header>
      <div className="rail" />
      <main>
        <div className="gameplay">
          <h2>{words.gameplay}</h2>
          {/* A focus stop, so the arrow keys scroll the gallery: Safari makes none for a scrolling box. */}
          <section aria-label={words.screenshots} className="shots" tabIndex={0}>
            <Trailer label={words.trailer} play={words.playTrailer} poster={video.poster} src={video.src} />
            {shots.map((shot, index) => (
              <button className="shot" key={shot.src} popoverTarget={`shot-${index}`} type="button">
                <img
                  alt={shot.alt}
                  decoding="async"
                  height={960}
                  loading="lazy"
                  sizes={SHOT_SIZES}
                  src={shot.src}
                  srcSet={shot.srcSet}
                  width={540}
                />
              </button>
            ))}
          </section>
          {/* Each screenshot large, which a tap on it opens with no script; hidden, its picture is not fetched. */}
          {shots.map((shot, index) => (
            <div className="closeup" id={`shot-${index}`} key={shot.src} popover="auto">
              <img alt={shot.alt} height={960} loading="lazy" src={shot.src} width={540} />
              <button aria-label={words.close} popoverTarget={`shot-${index}`} popoverTargetAction="hide" type="button" />
            </div>
          ))}
        </div>
        <article className="about">
          <div className="overview">
            <div>
              <h2>{words.about}</h2>
              <p className="claim">{claim}</p>
              <p>{how}</p>
            </div>
            <div aria-hidden="true" className="belt">
              <img alt="" height={152} loading="lazy" src="/media/scenes/robot.webp" width={128} />
              <svg fill="currentColor" viewBox="0 0 76 44">
                <path d="M0 1h14l18 21-18 21H0l18-21z" opacity=".3" />
                <path d="M22 1h14l18 21-18 21H22l18-21z" opacity=".65" />
                <path d="M44 1h14l18 21-18 21H44l18-21z" />
              </svg>
              <img alt="" height={86} loading="lazy" src="/media/scenes/robot-flat.webp" width={186} />
            </div>
          </div>
          <div className="features">
            {features.map((block, index) => (
              <section key={block.heading}>
                <picture>
                  <source
                    sizes="(max-width: 860px) min(88vw, 620px), min(28vw, 400px)"
                    srcSet={`/media/scenes/${SCENES[index]}-400.avif 400w, /media/scenes/${SCENES[index]}-760.avif 760w`}
                    type="image/avif"
                  />
                  <img alt="" height={475} loading="lazy" src={`/media/scenes/${SCENES[index]}.webp`} width={760} />
                </picture>
                <h3>{block.heading}</h3>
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
          </div>
          <section className="questions">
            <h2>{asked.title}</h2>
            {asked.list.map(({ ask, answer }) => (
              <div key={ask}>
                <h3>{ask}</h3>
                <p>{answer}</p>
              </div>
            ))}
          </section>
          <div className="offer">
            <p>{offer}</p>
            <Calls slug={slug} />
          </div>
        </article>
      </main>
      <Footer slug={slug} />
    </>
  );
}
