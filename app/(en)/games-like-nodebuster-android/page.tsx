import type { Metadata } from "next";
import { Calls } from "@/components/Calls";
import { Footer } from "@/components/Footer";
import { Logo } from "@/components/Logo";
import { guideData } from "@/lib/metadata";
import { ORIGIN } from "@/lib/site";

const PATH = "/games-like-nodebuster-android/";
const HEADING = "Games like Nodebuster on Android";
const IMAGE = "/media/og.jpg";
/** The day the text says the Google Play pages were checked. */
const CHECKED = "2026-12-23";
const TITLE = "Games like Nodebuster on Android | Flatbots";
const DESCRIPTION =
  "Nodebuster isn't on Android. Here are six games on Google Play built around upgrades, with US prices and which ones have ads.";

/** In English only, so it names no other language's page. */
export const metadata: Metadata = {
  alternates: { canonical: PATH },
  description: DESCRIPTION,
  metadataBase: new URL(ORIGIN),
  openGraph: {
    description: DESCRIPTION,
    images: [{ alt: "Flatbots", height: 630, url: IMAGE, width: 1200 }],
    locale: "en_US",
    siteName: "Flatbots",
    title: TITLE,
    type: "website",
    url: PATH,
  },
  title: TITLE,
  twitter: { card: "summary_large_image", description: DESCRIPTION, images: [IMAGE], title: TITLE },
};

const COLUMNS = ["Game", "Price in the US", "Ads", "Other purchases"];
const ROWS = [
  ["Flatbots", "Free to start, $2.99 once for the full game", "No", "None"],
  ["Keep on Mining!", "$3.99", "No", "None"],
  ["Space Rock Breaker", "$3.59", "No", "None"],
  ["Timberwild", "Free to start, $1.99 once for the full game", "No", "None"],
  ["Grow!", "Free", "No", "Yes"],
  ["Ore Buster", "Free", "Yes", "Yes"],
];

/** The other games, each with its Google Play page. */
const OTHERS = [
  {
    id: "com.EagleEyeGames.KeeponMining",
    name: "Keep on Mining!",
    text: "Pickaxes automatically mine the rocks inside your mining area. You turn ore into bars and spend them on upgrades in the skill tree. Later there's a mine that works on its own.",
  },
  {
    id: "com.funtaptic.spacerockbreaker",
    name: "Space Rock Breaker",
    text: "You shoot asteroids apart and drop the ore into a Plinko machine. The credits pay for upgrades in a big skill tree. The Google Play page says it's short.",
  },
  {
    id: "com.thiswaygames.treeincremental",
    name: "Timberwild",
    text: "You start each run with a set amount of stamina for chopping trees. When it's gone, you sell the logs and upgrade. Each of the five biomes ends with a boss tree. The first biome's free.",
  },
  {
    id: "com.Atopia.studio.Grow",
    name: "Grow!",
    text: "It's closer to a survivor game. You start smaller than an atom and fight waves of enemies. Upgrades carry over between runs. Eventually you grow bigger than a planet.",
  },
  {
    id: "com.tornupgaming.orebuster",
    name: "Ore Buster",
    text: "Of the six, this one seems to need the least input. Your miner walks and digs by itself while you tap the ore and fill in a skill tree.",
  },
];

/**
 * For who looks for Nodebuster on a phone: six games on Google Play, Flatbots first. Eduardo approved the text word for
 * word (2026-12-23, "pode publicar sim"), and the sentence that links the home (2026-12-27), and tests/nodebuster.md holds it for the test. The prices, the ads and the
 * purchases are what Google Play said that day: when one changes, change it in both, and the date in the text
 * and in CHECKED.
 */
export default function NodebusterPage() {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: guideData({ description: DESCRIPTION, heading: HEADING, image: IMAGE, modified: CHECKED, path: PATH }),
        }}
        type="application/ld+json"
      />
      <header className="bar">
        <a href="/">
          <Logo sizes="150px" />
        </a>
      </header>
      <div className="rail" />
      <main className="guide">
        <h1>{HEADING}</h1>
        <p>
          Nodebuster isn't on Android. It's a Windows game sold on{" "}
          <a href="https://store.steampowered.com/app/3107330/Nodebuster/">Steam</a>, and the app called Nodebuster on the
          App Store is a different game.
        </p>
        <p>
          These six games are on Google Play. Like Nodebuster, they're built around upgrades that let you get further each
          time. I make the first one, Flatbots. What I say about the other five comes from their Google Play pages, which I
          checked on December 23, 2026.
        </p>
        <table>
          <thead>
            <tr>
              {COLUMNS.map((name) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([game, ...cells]) => (
              <tr key={game}>
                <th scope="row">{game}</th>
                {cells.map((cell, index) => (
                  <td key={COLUMNS[index + 1]}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <section>
          <h2>Flatbots: Incremental Crusher</h2>
          <picture>
            <source
              sizes="(max-width: 860px) 91vw, 720px"
              srcSet="/media/scenes/chain-400.avif 400w, /media/scenes/chain-760.avif 760w"
              type="image/avif"
            />
            <img
              alt="Flatbots: crushed robots drop parts while lightning jumps between the ones around them"
              height={475}
              loading="lazy"
              src="/media/scenes/chain.webp"
              width={760}
            />
          </picture>
          <p>
            You drag a giant press across a factory floor and it slams down on its own. Crushed robots drop parts you can
            spend on 116 upgrades, like more reach, more damage or more robots. Some robots shock, burn or freeze the ones
            around them, so one hit can set off a chain.
          </p>
          <p>
            The game ends after 2 to 3 hours. You can play the first two maps in your browser. If you install the Android
            game from there, your progress carries over. Visit <a href="/">the Flatbots home page</a> for the trailer and FAQ.
          </p>
          <Calls campaign="nodebuster" slug="en" />
        </section>
        {OTHERS.map(({ id, name, text }) => (
          <section key={id}>
            <h2>
              <a href={`https://play.google.com/store/apps/details?id=${id}`}>{name}</a>
            </h2>
            <p>{text}</p>
          </section>
        ))}
        <section>
          <h2>Is Nodebuster available on mobile?</h2>
          <p>
            As of December 23, 2026, I couldn't find an Android or iPhone version from its developer, Goblobin.
          </p>
          <p>
            Nodebuster belongs to Goblobin. This page isn't affiliated with Goblobin or any of the other games listed.
          </p>
        </section>
      </main>
      <Footer slug="en" />
    </>
  );
}
