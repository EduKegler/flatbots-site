/** The site's own words, around the store text. A language needs its entry here before it is published. */
export interface Ui {
  /**
   * The home page's title and meta description, which the link preview repeats. The site's own text, not the store's, as
   * Eduardo approved it (2026-12-27): no test checks the number of modules, so when it changes, change it here.
   */
  title: string;
  description: string;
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
  /** Over the trailer and the screenshots. */
  gameplay: string;
  /** Closes a screenshot opened large. */
  close: string;
  languages: string;
  privacy: string;
  /** What a search result says under the privacy policy's title. */
  privacyDescription: string;
  contact: string;
  /** The attribution Google's badge guidelines ask for. */
  trademark: string;
}

export const UI: Record<string, Ui> = {
  de: {
    about: "Flatbots: ein Android-Spiel, in dem du Roboter plattmachst",
    badge: "Jetzt bei Google Play",
    close: "Schließen",
    contact: "Kontakt",
    description: "Zerquetsch Roboter, bau mit den Teilen 116 Module ein und rüste sie auf. Keine Werbung. Gratis-Demo im Browser. Auf Android spielst du den Anfang gratis.",
    gameplay: "Gameplay",
    languages: "Sprache",
    playDemo: "Demo im Browser spielen",
    playTrailer: "Trailer abspielen",
    privacy: "Datenschutzerklärung",
    privacyDescription: "Welche Daten das Spiel Flatbots erfasst, wofür sie dienen und wie du das Senden abschaltest oder sie löschen lässt.",
    screenshots: "Screenshots",
    title: "Flatbots: Roboterpresse | Incremental Game für Android",
    trademark: "Google Play und das Google Play-Logo sind Marken von Google LLC.",
    trailer: "Trailer",
  },
  en: {
    about: "Flatbots: a robot-crushing game for Android",
    badge: "Get it on Google Play",
    close: "Close",
    contact: "Contact",
    description: "Crush robots with a giant press and set off chain reactions. 116 modules, no ads. Free browser demo. Start free on Android, one purchase unlocks the rest.",
    gameplay: "Gameplay",
    languages: "Language",
    playDemo: "Play the demo in your browser",
    playTrailer: "Play the trailer",
    privacy: "Privacy Policy",
    privacyDescription: "What data the game Flatbots collects, what it is for, and how to turn it off or have it deleted.",
    screenshots: "Screenshots",
    title: "Flatbots: Incremental Crusher | Incremental game for Android",
    trademark: "Google Play and the Google Play logo are trademarks of Google LLC.",
    trailer: "Trailer",
  },
  es: {
    about: "Flatbots: un juego para Android de aplastar robots",
    badge: "Descargar en Google Play",
    close: "Cerrar",
    contact: "Contacto",
    description: "Aplasta robots y usa sus piezas para instalar 116 módulos. Sin anuncios. Demo web gratis. En Android, empieza gratis y desbloquea el resto con un solo pago.",
    gameplay: "Gameplay",
    languages: "Idioma",
    playDemo: "Juega la demo en el navegador",
    playTrailer: "Ver el tráiler",
    privacy: "Política de privacidad",
    privacyDescription: "Qué datos recopila el juego Flatbots, para qué sirven y cómo desactivar el envío o pedir que se borren.",
    screenshots: "Capturas de pantalla",
    title: "Flatbots: Aplasta robots | juego incremental para Android",
    trademark: "Google Play y el logotipo de Google Play son marcas comerciales de Google LLC.",
    trailer: "Tráiler",
  },
  fr: {
    about: "Flatbots : un jeu Android où tu écrases des robots",
    badge: "Disponible sur Google Play",
    close: "Fermer",
    contact: "Contact",
    description: "Écrase des robots avec une presse géante et utilise leurs pièces pour installer et améliorer 116 modules. Sans pub. Démo gratuite dans ton navigateur.",
    gameplay: "Gameplay",
    languages: "Langue",
    playDemo: "Joue à la démo dans ton navigateur",
    playTrailer: "Lire la bande-annonce",
    privacy: "Politique de confidentialité",
    privacyDescription: "Quelles données le jeu Flatbots collecte, à quoi elles servent et comment désactiver leur envoi ou demander leur suppression.",
    screenshots: "Captures d’écran",
    title: "Flatbots : Écrase-robots | jeu incrémental Android",
    trademark: "Google Play et le logo Google Play sont des marques de Google LLC.",
    trailer: "Bande-annonce",
  },
  it: {
    about: "Flatbots: un gioco per Android in cui schiacci robot",
    badge: "Disponibile su Google Play",
    close: "Chiudi",
    contact: "Contatti",
    description: "Schiaccia i robot e usa i pezzi per installare e potenziare 116 moduli. Niente pubblicità. Demo gratis nel browser. Su Android puoi iniziare gratis.",
    gameplay: "Gameplay",
    languages: "Lingua",
    playDemo: "Gioca alla demo nel browser",
    playTrailer: "Guarda il trailer",
    privacy: "Informativa sulla privacy",
    privacyDescription: "Quali dati raccoglie il gioco Flatbots, a cosa servono e come disattivarne l’invio o chiederne la cancellazione.",
    screenshots: "Screenshot",
    title: "Flatbots: Schiaccia robot | gioco incrementale per Android",
    trademark: "Google Play e il logo Google Play sono marchi di Google LLC.",
    trailer: "Trailer",
  },
  ja: {
    about: "Flatbots：ロボットをつぶすAndroidゲーム",
    badge: "Google Play で手に入れよう",
    close: "閉じる",
    contact: "お問い合わせ",
    description: "巨大プレスでロボットをつぶして、連鎖反応を起こそう。集めたパーツで116個のモジュールを設置。広告なし。ブラウザで無料体験版をプレイできます。",
    gameplay: "ゲームプレイ",
    languages: "言語",
    playDemo: "ブラウザで体験版をプレイ",
    playTrailer: "トレーラーを再生",
    privacy: "プライバシーポリシー",
    privacyDescription: "Flatbotsが収集するデータとその利用目的、送信を停止する方法、削除を依頼する方法をご案内します。",
    screenshots: "スクリーンショット",
    title: "Flatbots: ロボットをつぶすインクリメンタルゲーム | Android",
    trademark: "Google Play および Google Play ロゴは Google LLC の商標です。",
    trailer: "トレーラー",
  },
  ko: {
    about: "Flatbots: 로봇을 부수는 Android 게임",
    badge: "Google Play에서 다운로드",
    close: "닫기",
    contact: "문의",
    description: "프레스로 로봇을 부수고 부품으로 모듈 116개를 설치하고 강화하세요. 광고는 없어요. 브라우저에서 무료로 체험해 보세요.",
    gameplay: "게임플레이",
    languages: "언어",
    playDemo: "브라우저에서 데모 플레이하기",
    playTrailer: "예고편 재생",
    privacy: "개인정보 처리방침",
    privacyDescription: "Flatbots 게임이 수집하는 데이터와 사용 목적, 전송을 끄거나 삭제를 요청하는 방법을 안내합니다.",
    screenshots: "스크린샷",
    title: "Flatbots: 로봇을 부수는 증분형 게임 | Android",
    trademark: "Google Play 및 Google Play 로고는 Google LLC의 상표입니다.",
    trailer: "예고편",
  },
  pl: {
    about: "Flatbots: gra na system Android, w której miażdżysz roboty",
    badge: "Pobierz z Google Play",
    close: "Zamknij",
    contact: "Kontakt",
    description: "Miażdż roboty, a zdobyte części wykorzystaj do montażu i ulepszania 116 modułów. Bez reklam. Darmowe demo w przeglądarce. Na Androidzie zaczniesz za darmo.",
    gameplay: "Rozgrywka",
    languages: "Język",
    playDemo: "Zagraj w demo w przeglądarce",
    playTrailer: "Odtwórz zwiastun",
    privacy: "Polityka prywatności",
    privacyDescription: "Jakie dane zbiera gra Flatbots, do czego służą oraz jak wyłączyć ich wysyłanie lub poprosić o ich usunięcie.",
    screenshots: "Zrzuty ekranu",
    title: "Flatbots: Miażdż roboty | gra inkrementalna na Androida",
    trademark: "Google Play i logo Google Play są znakami towarowymi Google LLC.",
    trailer: "Zwiastun",
  },
  pt: {
    about: "Flatbots: um jogo de esmagar robôs para Android",
    badge: "Disponível no Google Play",
    close: "Fechar",
    contact: "Contato",
    description: "Esmague robôs com a prensa gigante e cause reações em cadeia. 116 módulos, sem anúncios. Demo grátis no navegador. No Android, comece grátis e pague uma vez só.",
    gameplay: "Gameplay",
    languages: "Idioma",
    playDemo: "Jogue a demo no navegador",
    playTrailer: "Assistir ao trailer",
    privacy: "Política de privacidade",
    privacyDescription: "Quais dados o jogo Flatbots coleta, para que servem e como desligar o envio ou pedir que sejam apagados.",
    screenshots: "Capturas de tela",
    title: "Flatbots: Esmaga-Robôs | jogo incremental para Android",
    trademark: "Google Play e o logotipo do Google Play são marcas registradas da Google LLC.",
    trailer: "Trailer",
  },
  ru: {
    about: "Flatbots: игра для Android, где ты давишь роботов",
    badge: "Скачать из Google Play",
    close: "Закрыть",
    contact: "Контакты",
    description: "Дави роботов и используй их детали, чтобы ставить и улучшать 116 модулей. Без рекламы. Бесплатное демо в браузере. На Android начни бесплатно.",
    gameplay: "Геймплей",
    languages: "Язык",
    playDemo: "Сыграй в демо в браузере",
    playTrailer: "Смотреть трейлер",
    privacy: "Политика конфиденциальности",
    privacyDescription: "Какие данные собирает игра Flatbots, для чего они нужны и как отключить их отправку или попросить их удалить.",
    screenshots: "Скриншоты",
    title: "Flatbots: Дави роботов | инкрементальная игра на Android",
    trademark: "Google Play и логотип Google Play являются товарными знаками Google LLC.",
    trailer: "Трейлер",
  },
  "zh-hans": {
    about: "Flatbots：压扁机器人的 Android 游戏",
    badge: "去商店下载 Google Play",
    close: "关闭",
    contact: "联系我们",
    description: "用巨大的冲压机压扁机器人，引发连锁反应。用零件安装116个模块。无广告。浏览器可免费试玩，安卓版可免费开玩，一次付费解锁后续内容。",
    gameplay: "游戏玩法",
    languages: "语言",
    playDemo: "在浏览器中试玩",
    playTrailer: "播放预告片",
    privacy: "隐私政策",
    privacyDescription: "Flatbots 游戏收集哪些数据、用途是什么，以及如何关闭发送或申请删除。",
    screenshots: "游戏截图",
    title: "Flatbots: 压扁机器人的增量游戏 | 安卓",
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
/** The address on every page, the privacy policy's too (Eduardo, 2026-12-30). studio@kegler.dev is for the company's own accounts. */
export const EMAIL = "support@kegler.dev";
