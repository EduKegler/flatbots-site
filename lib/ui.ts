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
  de: {
    about: "Flatbots: ein Android-Spiel, in dem du Roboter plattmachst",
    badge: "Jetzt bei Google Play",
    contact: "Kontakt",
    languages: "Sprache",
    playDemo: "Demo im Browser spielen",
    playTrailer: "Trailer abspielen",
    privacy: "Datenschutzerklärung",
    screenshots: "Screenshots",
    titleSuffix: "Android-Spiel",
    trademark: "Google Play und das Google Play-Logo sind Marken von Google LLC.",
    trailer: "Trailer",
  },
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
  es: {
    about: "Flatbots: un juego para Android de aplastar robots",
    badge: "Descargar en Google Play",
    contact: "Contacto",
    languages: "Idioma",
    playDemo: "Juega la demo en el navegador",
    playTrailer: "Ver el tráiler",
    privacy: "Política de privacidad",
    screenshots: "Capturas de pantalla",
    titleSuffix: "juego para Android",
    trademark: "Google Play y el logotipo de Google Play son marcas comerciales de Google LLC.",
    trailer: "Tráiler",
  },
  fr: {
    about: "Flatbots : un jeu Android où tu écrases des robots",
    badge: "Disponible sur Google Play",
    contact: "Contact",
    languages: "Langue",
    playDemo: "Joue à la démo dans ton navigateur",
    playTrailer: "Lire la bande-annonce",
    privacy: "Politique de confidentialité",
    screenshots: "Captures d’écran",
    titleSuffix: "jeu Android",
    trademark: "Google Play et le logo Google Play sont des marques de Google LLC.",
    trailer: "Bande-annonce",
  },
  it: {
    about: "Flatbots: un gioco per Android in cui schiacci robot",
    badge: "Disponibile su Google Play",
    contact: "Contatti",
    languages: "Lingua",
    playDemo: "Gioca alla demo nel browser",
    playTrailer: "Guarda il trailer",
    privacy: "Informativa sulla privacy",
    screenshots: "Screenshot",
    titleSuffix: "gioco per Android",
    trademark: "Google Play e il logo Google Play sono marchi di Google LLC.",
    trailer: "Trailer",
  },
  ja: {
    about: "Flatbots：ロボットをつぶすAndroidゲーム",
    badge: "Google Play で手に入れよう",
    contact: "お問い合わせ",
    languages: "言語",
    playDemo: "ブラウザで体験版をプレイ",
    playTrailer: "トレーラーを再生",
    privacy: "プライバシーポリシー",
    screenshots: "スクリーンショット",
    titleSuffix: "Androidゲーム",
    trademark: "Google Play および Google Play ロゴは Google LLC の商標です。",
    trailer: "トレーラー",
  },
  ko: {
    about: "Flatbots: 로봇을 부수는 Android 게임",
    badge: "Google Play에서 다운로드",
    contact: "문의",
    languages: "언어",
    playDemo: "브라우저에서 데모 플레이하기",
    playTrailer: "예고편 재생",
    privacy: "개인정보 처리방침",
    screenshots: "스크린샷",
    titleSuffix: "Android 게임",
    trademark: "Google Play 및 Google Play 로고는 Google LLC의 상표입니다.",
    trailer: "예고편",
  },
  pl: {
    about: "Flatbots: gra na system Android, w której miażdżysz roboty",
    badge: "Pobierz z Google Play",
    contact: "Kontakt",
    languages: "Język",
    playDemo: "Zagraj w demo w przeglądarce",
    playTrailer: "Odtwórz zwiastun",
    privacy: "Polityka prywatności",
    screenshots: "Zrzuty ekranu",
    titleSuffix: "gra na Androida",
    trademark: "Google Play i logo Google Play są znakami towarowymi Google LLC.",
    trailer: "Zwiastun",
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
  ru: {
    about: "Flatbots: игра для Android, где ты давишь роботов",
    badge: "Скачать из Google Play",
    contact: "Контакты",
    languages: "Язык",
    playDemo: "Сыграй в демо в браузере",
    playTrailer: "Смотреть трейлер",
    privacy: "Политика конфиденциальности",
    screenshots: "Скриншоты",
    titleSuffix: "игра для Android",
    trademark: "Google Play и логотип Google Play являются товарными знаками Google LLC.",
    trailer: "Трейлер",
  },
  "zh-hans": {
    about: "Flatbots：压扁机器人的 Android 游戏",
    badge: "去商店下载 Google Play",
    contact: "联系我们",
    languages: "语言",
    playDemo: "在浏览器中试玩",
    playTrailer: "播放预告片",
    privacy: "隐私政策",
    screenshots: "游戏截图",
    titleSuffix: "安卓游戏",
    trademark: "Google Play 和 Google Play 徽标是 Google LLC 的商标。",
    trailer: "预告片",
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
