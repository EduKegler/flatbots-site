/** What people ask about the game before installing it, answered on every home page. */
export interface Questions {
  title: string;
  list: { ask: string; answer: string; link?: Link }[];
}

/** A last sentence with a link in it, after an answer: the text before the link, the link's own, its address, the rest. */
export interface Link {
  before: string;
  text: string;
  href: string;
  after: string;
}

/**
 * The same five questions in each language: idle or not, price and ads, offline, iPhone and PC, how long. The site's own
 * text, not the store's, which may not say a price. No test checks the numbers: when one changes, change it here.
 * - The price is what the Play Console asks in the country named (product com.ekegler.flatbots.fullgame, 2026-12-21).
 *   Google Play takes no payment in Russia, so the Russian page says the full game cannot be bought there.
 * - The minutes are the game's forecast of 1.12 (npm run forecast there): the second milestone, where the free part ends,
 *   at 8 to 19 minutes, 11 in the middle, and the last one at 110 to 210, 183 in the middle.
 */
const QUESTIONS: Record<string, Questions> = {
  de: {
    list: [
      {
        answer: "Nein. Flatbots ist ein aktives Incremental-Game: Du bewegst die Presse und machst die Roboter selbst platt. Bei geschlossenem Spiel gibt es keinen Fortschritt.",
        ask: "Ist Flatbots ein Idle-Game?",
      },
      {
        answer: "Der Anfang ist kostenlos. In Deutschland schaltest du für einmalig 3,29\u00a0€ das ganze Spiel frei. Es gibt keine Werbung und sonst nichts zu kaufen.",
        ask: "Ist Flatbots kostenlos? Gibt es Werbung?",
      },
      {
        answer: "Ja. Einmal installiert, läuft das Spiel ohne Internet. Eine Verbindung brauchst du, um das ganze Spiel zu kaufen oder den Kauf auf einem neuen Handy wiederherzustellen.",
        ask: "Kann ich Flatbots offline spielen?",
      },
      {
        answer: "Das ganze Spiel gibt es für Android und auf itch.io für Windows-PCs. Auf dem iPhone oder Mac kannst du die Demo kostenlos im Browser spielen.",
        ask: "Kann ich Flatbots auf dem iPhone oder PC spielen?",
      },
      {
        answer: "Der kostenlose Teil dauert etwa 10 bis 15 Minuten, das ganze Spiel ungefähr 2 bis 3 Stunden, je nachdem, welche Upgrades du wählst.",
        ask: "Wie lange dauert Flatbots?",
      },
    ],
    title: "Fragen und Antworten",
  },
  en: {
    list: [
      {
        answer: "No. Flatbots is an active incremental game: you move the press and crush the robots yourself. You don’t earn anything while the game is closed.",
        ask: "Is Flatbots an idle game?",
        link: { before: "If you like Nodebuster, see ", text: "six Android games like it", href: "/games-like-nodebuster-android/", after: ", Flatbots included." },
      },
      {
        answer: "It’s free to start. The full game costs $2.99 in the US, and you only pay once. There are no ads and nothing else to buy.",
        ask: "Is Flatbots free? Does it have ads?",
      },
      {
        answer: "Yes. Once installed, the game runs without internet. You need a connection to buy the full game, or to restore your purchase on a new phone.",
        ask: "Can I play Flatbots offline?",
      },
      {
        answer: "The full game is on Android and, for Windows PCs, on itch.io. On an iPhone or a Mac, you can play the demo in your browser for free.",
        ask: "Can I play Flatbots on iPhone or PC?",
      },
      {
        answer: "The free part takes about 10 to 15 minutes, and the whole game around 2 to 3 hours, depending on the upgrades you choose.",
        ask: "How long is Flatbots?",
      },
    ],
    title: "Questions and answers",
  },
  es: {
    list: [
      {
        answer: "No. Flatbots es un juego incremental activo: tú mueves la prensa y aplastas los robots. El juego no avanza mientras está cerrado.",
        ask: "¿Flatbots es un juego idle?",
      },
      {
        answer: "Empezar es gratis. En Estados Unidos, el juego completo cuesta 2,99\u00a0USD y solo pagas una vez. Google Play muestra el precio de tu país. No hay anuncios ni nada más que comprar.",
        ask: "¿Flatbots es gratis? ¿Tiene anuncios?",
      },
      {
        answer: "Sí. Una vez instalado, el juego funciona sin internet. Necesitas conexión para comprar el juego completo o restaurar la compra en un teléfono nuevo.",
        ask: "¿Puedo jugar a Flatbots sin internet?",
      },
      {
        answer: "El juego completo está en Android y, para PC con Windows, en itch.io. En un iPhone o en una Mac puedes jugar la demo gratis en el navegador.",
        ask: "¿Puedo jugar a Flatbots en iPhone o PC?",
      },
      {
        answer: "La parte gratis dura unos 10 a 15 minutos, y el juego entero, unas 2 a 3 horas, según las mejoras que elijas.",
        ask: "¿Cuánto dura Flatbots?",
      },
    ],
    title: "Preguntas y respuestas",
  },
  fr: {
    list: [
      {
        answer: "Non. Flatbots est un jeu incrémental actif\u00a0: c’est toi qui déplaces la presse et qui écrases les robots. Tu ne progresses pas quand le jeu est fermé.",
        ask: "Flatbots est-il un idle game\u00a0?",
      },
      {
        answer: "Le début est gratuit. En France, un seul achat de 3,29\u00a0€ débloque le jeu complet. Il n’y a pas de publicité et rien d’autre à acheter.",
        ask: "Flatbots est-il gratuit\u00a0? Y a-t-il des publicités\u00a0?",
      },
      {
        answer: "Oui. Une fois installé, le jeu fonctionne sans internet. Il te faut une connexion pour acheter le jeu complet ou restaurer ton achat sur un nouveau téléphone.",
        ask: "Peut-on jouer à Flatbots hors ligne\u00a0?",
      },
      {
        answer: "Le jeu complet existe sur Android et, pour PC Windows, sur itch.io. Sur iPhone ou sur Mac, tu peux jouer gratuitement à la démo dans ton navigateur.",
        ask: "Peut-on jouer à Flatbots sur iPhone ou PC\u00a0?",
      },
      {
        answer: "La partie gratuite dure environ 10 à 15 minutes, et le jeu entier environ 2 à 3 heures, selon les améliorations que tu choisis.",
        ask: "Combien de temps dure Flatbots\u00a0?",
      },
    ],
    title: "Questions et réponses",
  },
  it: {
    list: [
      {
        answer: "No. Flatbots è un gioco incrementale attivo: sei tu a muovere la pressa e a schiacciare i robot. Quando chiudi il gioco, i progressi si fermano.",
        ask: "Flatbots è un idle game?",
      },
      {
        answer: "Iniziare è gratis. In Italia sblocchi il gioco completo con un unico acquisto da 3,39\u00a0€. Non ci sono pubblicità e non c’è altro da comprare.",
        ask: "Flatbots è gratis? Ci sono pubblicità?",
      },
      {
        answer: "Sì. Una volta installato, il gioco funziona senza internet. La connessione serve per comprare il gioco completo o ripristinare l’acquisto su un nuovo telefono.",
        ask: "Posso giocare a Flatbots offline?",
      },
      {
        answer: "Il gioco completo è su Android e, per PC Windows, su itch.io. Su iPhone o Mac puoi giocare gratis alla demo nel browser.",
        ask: "Posso giocare a Flatbots su iPhone o PC?",
      },
      {
        answer: "La parte gratuita dura circa 10-15 minuti, il gioco intero circa 2-3 ore, a seconda dei potenziamenti che scegli.",
        ask: "Quanto dura Flatbots?",
      },
    ],
    title: "Domande e risposte",
  },
  ja: {
    list: [
      {
        answer: "いいえ。自分でプレス機を動かしてロボットをつぶすゲームです。ゲームを閉じている間は進行しません。",
        ask: "Flatbotsは放置ゲームですか？",
      },
      {
        answer: "無料で始められます。完全版は買い切りで、日本では520円です。広告や追加課金はありません。",
        ask: "無料で遊べますか？広告はありますか？",
      },
      {
        answer: "はい。インストールすれば、インターネットなしで遊べます。完全版を購入するときと、新しいスマホで購入を復元するときは接続が必要です。",
        ask: "オフラインで遊べますか？",
      },
      {
        answer: "完全版はAndroidのほか、Windowsパソコンでも遊べます（itch.ioで販売中）。iPhoneやMacでは、ブラウザで体験版を無料で遊べます。",
        ask: "iPhoneやPCでも遊べますか？",
      },
      {
        answer: "無料の部分は約10～15分、ゲーム全体では約2～3時間です。選ぶアップグレードによって変わります。",
        ask: "プレイ時間はどのくらいですか？",
      },
    ],
    title: "よくある質問",
  },
  ko: {
    list: [
      {
        answer: "아니요. 직접 프레스를 움직여 로봇을 부수는 게임이에요. 게임을 꺼 두면 진행되지 않아요.",
        ask: "Flatbots는 방치형 게임인가요?",
      },
      {
        answer: "무료로 시작할 수 있어요. 한국에서는 4,300원을 한 번만 결제하면 전체 게임을 즐길 수 있어요. 광고나 추가 결제는 없어요.",
        ask: "Flatbots는 무료인가요? 광고가 있나요?",
      },
      {
        answer: "네. 설치한 뒤에는 인터넷 없이도 할 수 있어요. 전체 게임을 구매하거나 새 휴대폰에서 구매를 복원할 때는 연결이 필요해요.",
        ask: "오프라인으로 플레이할 수 있나요?",
      },
      {
        answer: "전체 게임은 Android에서 할 수 있고, Windows PC용은 itch.io에 있어요. iPhone이나 Mac에서는 브라우저로 데모를 무료로 플레이할 수 있어요.",
        ask: "iPhone이나 PC에서도 할 수 있나요?",
      },
      {
        answer: "무료 구간은 약 10~15분, 게임 전체는 약 2~3시간이에요. 어떤 업그레이드를 고르는지에 따라 달라져요.",
        ask: "플레이 시간은 얼마나 되나요?",
      },
    ],
    title: "자주 묻는 질문",
  },
  pl: {
    list: [
      {
        answer: "Nie. Flatbots to aktywna gra inkrementalna: samodzielnie przesuwasz prasę i miażdżysz roboty. Gdy gra jest zamknięta, nie robisz postępów.",
        ask: "Czy Flatbots to gra idle?",
      },
      {
        answer: "Zaczynasz za darmo. W Polsce pełna wersja kosztuje 14,99\u00a0zł i płacisz tylko raz. Nie ma reklam ani dodatkowych opłat.",
        ask: "Czy Flatbots jest za darmo? Czy ma reklamy?",
      },
      {
        answer: "Tak. Po zainstalowaniu gra działa bez internetu. Połączenie jest potrzebne do zakupu pełnej wersji albo przywrócenia zakupu na nowym telefonie.",
        ask: "Czy we Flatbots można grać offline?",
      },
      {
        answer: "Pełna wersja jest dostępna na Androida oraz, na komputery z Windows, na itch.io. Na iPhonie i Macu możesz za darmo zagrać w demo w przeglądarce.",
        ask: "Czy we Flatbots można grać na iPhonie lub PC?",
      },
      {
        answer: "Darmowa część zajmuje około 10–15 minut, a cała gra około 2–3 godzin, zależnie od wybranych ulepszeń.",
        ask: "Ile trwa Flatbots?",
      },
    ],
    title: "Pytania i odpowiedzi",
  },
  pt: {
    list: [
      {
        answer: "Não. O Flatbots é um jogo incremental ativo: quem move a prensa e esmaga os robôs é você. Com o jogo fechado, o progresso para.",
        ask: "O Flatbots é um jogo idle?",
      },
      {
        answer: "Começar é grátis. No Brasil, o jogo completo custa R$\u00a014,90, e você paga uma vez só. Não tem anúncios nem mais nada para comprar.",
        ask: "O Flatbots é grátis? Tem anúncios?",
      },
      {
        answer: "Sim. Depois de instalado, o jogo funciona sem internet. Você precisa de conexão para comprar o jogo completo ou restaurar a compra em um celular novo.",
        ask: "Dá para jogar Flatbots sem internet?",
      },
      {
        answer: "O jogo completo está no Android e, para PC com Windows, no itch.io. No iPhone ou no Mac, você pode jogar a demo de graça no navegador.",
        ask: "Dá para jogar Flatbots no iPhone ou no PC?",
      },
      {
        answer: "A parte grátis leva uns 10 a 15 minutos, e o jogo inteiro, umas 2 a 3 horas, dependendo das melhorias que você escolher.",
        ask: "Quanto tempo dura o Flatbots?",
      },
    ],
    title: "Perguntas e respostas",
  },
  ru: {
    list: [
      {
        answer: "Нет. Flatbots — активная инкрементальная игра: ты двигаешь пресс и давишь роботов. Когда игра закрыта, прогресс останавливается.",
        ask: "Flatbots — это idle-игра?",
      },
      {
        answer: "Начать можно бесплатно. В США полная версия стоит 2,99\u00a0$, платишь один раз. Цену для твоей страны можно посмотреть в Google Play. Рекламы нет, и больше покупать нечего. В России купить полную версию сейчас нельзя: Google Play не принимает там оплату.",
        ask: "Flatbots бесплатная? В ней есть реклама?",
      },
      {
        answer: "Да. После установки игра работает без интернета. Подключение нужно для покупки полной версии или восстановления покупки на новом телефоне.",
        ask: "Можно ли играть во Flatbots без интернета?",
      },
      {
        answer: "Полная версия есть на Android, а для ПК с Windows — на itch.io. На iPhone и Mac можно бесплатно сыграть в демо в браузере.",
        ask: "Можно ли играть во Flatbots на iPhone или ПК?",
      },
      {
        answer: "Бесплатная часть занимает около 10–15 минут, а вся игра — около 2–3 часов, в зависимости от выбранных улучшений.",
        ask: "Сколько длится Flatbots?",
      },
    ],
    title: "Вопросы и ответы",
  },
  "zh-hans": {
    list: [
      {
        answer: "不是。你要亲手移动冲压机，把机器人压扁。关闭游戏后，游戏就会暂停，不会自动获得资源。",
        ask: "Flatbots 是放置游戏吗？",
      },
      {
        answer: "可以免费开始玩。完整版为一次性购买，美国售价 2.99 美元，你所在地区的价格以 Google Play 显示为准。没有广告，也无需再付费。",
        ask: "Flatbots 免费吗？有广告吗？",
      },
      {
        answer: "可以。安装后无需联网即可游玩。购买完整版，或在新手机上恢复购买时，需要联网。",
        ask: "Flatbots 可以离线玩吗？",
      },
      {
        answer: "完整版支持 Android，Windows 电脑版在 itch.io 上。在 iPhone 或 Mac 上，可以用浏览器免费试玩。",
        ask: "Flatbots 能在 iPhone 或电脑上玩吗？",
      },
      {
        answer: "免费部分约 10～15 分钟，整个游戏约 2～3 小时，取决于你选择的升级。",
        ask: "Flatbots 能玩多久？",
      },
    ],
    title: "常见问题",
  },
};

export function questions(slug: string): Questions {
  const found = QUESTIONS[slug];
  if (!found) throw new Error(`lib/questions.ts has no answers for ${slug}`);
  return found;
}
