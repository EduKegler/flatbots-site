import { PlayLink } from "@/components/PlayLink";
import { locale, playUrl } from "@/lib/site";
import { ui } from "@/lib/ui";

/**
 * The official Google Play badge, in the page's language, and the demo beside it, or under it on a phone. A page that
 * names its `campaign` keeps it wherever the visitor came from, so the Play Console tells that page's installs apart:
 * the languages' pages give the place it was, such as Google, instead (PlayLink.tsx).
 */
export function Calls({ campaign, slug }: { campaign?: string; slug: string }) {
  const here = locale(slug);
  const words = ui(slug);
  const badge = <img alt={words.badge} height={250} src={`/media/badges/${here.badge}.png`} width={646} />;
  return (
    <div className="calls">
      {campaign ? (
        <a className="badge" href={playUrl(here, campaign)}>
          {badge}
        </a>
      ) : (
        <PlayLink href={playUrl(here)}>{badge}</PlayLink>
      )}
      <a className="demo" href="/play/">
        <svg aria-hidden="true" viewBox="0 0 20 20">
          <path d="M4 2Q4 0 6 1L18 9Q19 10 18 11L6 19Q4 20 4 18Z" />
        </svg>
        <span>{words.playDemo}</span>
      </a>
    </div>
  );
}
