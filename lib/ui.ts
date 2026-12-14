/** The site's own words, around the store text. A language needs its entry here before it is published. */
export interface Ui {
  /** After the store name in the page title. */
  titleSuffix: string;
  /**
   * Over the store's description: the game's name and platform in words a reader sees. The logo is a picture and the
   * title sits in the tab, so without this the page's text never says either (claude-seo, 2026-12-14).
   */
  about: string;
  playDemo: string;
  /** The official badge's text, as its alt. */
  badge: string;
  trailer: string;
  /** The big button over the trailer's cover. */
  playTrailer: string;
  screenshots: string;
  languages: string;
  privacy: string;
  contact: string;
  /** The attribution Google's badge guidelines ask for. */
  trademark: string;
}

export const UI: Record<string, Ui> = {
  en: {
    about: "Flatbots: a robot-crushing game for Android",
    badge: "Get it on Google Play",
    contact: "Contact",
    languages: "Language",
    playDemo: "Play the demo in your browser",
    playTrailer: "Play the trailer",
    privacy: "Privacy Policy",
    screenshots: "Screenshots",
    titleSuffix: "Android game",
    trademark: "Google Play and the Google Play logo are trademarks of Google LLC.",
    trailer: "Trailer",
  },
  pt: {
    about: "Flatbots: um jogo de esmagar robôs para Android",
    badge: "Disponível no Google Play",
    contact: "Contato",
    languages: "Idioma",
    playDemo: "Jogue a demo no navegador",
    playTrailer: "Assistir ao trailer",
    privacy: "Política de privacidade",
    screenshots: "Capturas de tela",
    titleSuffix: "jogo para Android",
    trademark: "Google Play e o logotipo do Google Play são marcas registradas da Google LLC.",
    trailer: "Trailer",
  },
};

export function ui(slug: string): Ui {
  const found = UI[slug];
  if (!found) throw new Error(`lib/ui.ts has no words for ${slug}`);
  return found;
}

/** Each language's name in itself, for the language links. */
export const AUTONYMS: Record<string, string> = {
  de: "Deutsch",
  en: "English",
  es: "Español",
  fr: "Français",
  it: "Italiano",
  ja: "日本語",
  ko: "한국어",
  pl: "Polski",
  pt: "Português",
  ru: "Русский",
  "zh-hans": "简体中文",
};

export const COMPANY = "Eduardo da Silva Kegler Desenvolvimento de Software Ltda";
export const EMAIL = "contato@kegler.dev";
