import type { Locale } from "./locale";

const pluralRules = new Intl.PluralRules("pl-PL");

const plural = (count: number, forms: { one: string; few: string; many: string }) => {
  const category = pluralRules.select(count);
  return category === "one" || category === "few" ? forms[category] : forms.many;
};

const wordForms = { one: "słowo", few: "słowa", many: "słów" };
const dayForms = { one: "dzień", few: "dni", many: "dni" };

export const pl: Locale = {
  strings: {
    back: "Wstecz",
    done: "Zacznij czytać",
    email: "E-mail",
    password: "Hasło",
    showPassword: "Pokaż hasło",
    hidePassword: "Ukryj hasło",
    signIn: { signIn: "Zaloguj się", signUp: "Załóż konto" },
    signInSwitch: { signIn: "Mam już konto", signUp: "Jestem tu pierwszy raz" },
    signInTitles: { signIn: ["Witaj", "ponownie"], signUp: ["Załóż", "konto"] },
    signInErrors: {
      wrongPassword: "E-mail lub hasło jest nieprawidłowe.",
      notVerified: "Najpierw otwórz link z e-maila.",
      shortPassword: "Użyj hasła, które ma co najmniej 8 znaków.",
      offline: "Lichtpuntje nie może się połączyć. Spróbuj ponownie.",
      failed: "Nie udało się. Spróbuj ponownie.",
    },
    verifyTitle: ["Sprawdź", "pocztę"],
    verifySent: (email) => `Wysłaliśmy link na adres ${email}. Otwórz go i wróć tutaj.`,
    verifyResent: "Wysłaliśmy nowy link.",
    verifyDone: "Link już otwarty",
    verifyResend: "Wyślij link ponownie",
    verifyConfirmed: "Twój e-mail jest potwierdzony. Zaloguj się.",
    privacy: "Prywatność",
    signOut: "Wyloguj się",
    deleteAccount: "Usuń konto",
    deleteWarning:
      "To usunie twoje konto i wszystko, co Lichtpuntje o tobie przechowuje, także artykuły i słowa na tym urządzeniu. Tego nie da się cofnąć.",
    deleteConfirm: "Usuń na zawsze",
    deleteFailed: "Konto nie zostało usunięte. Spróbuj ponownie.",
    homeScreenTitle: ["Do ekranu", "początkowego"],
    homeScreenSteps: [
      "Stuknij przycisk Udostępnij na dole.",
      "Wybierz „Do ekranu początkowego”.",
      "Otwieraj Lichtpuntje z ekranu początkowego.",
    ],
    targetTitle: ["Język", "czytania"],
    languageTitle: ["Twój", "język"],
    levelTitle: ["Twój", "poziom"],
    styleTitle: ["Styl", "pisania"],
    lengthTitle: ["Długość", "artykułu"],
    topicsTitle: ["Ulubione", "tematy"],
    reminderTitles: { morning: ["Poranna", "wiadomość"], evening: ["Wieczorna", "wiadomość"] },
    settingsTitle: ["Twoje", "ustawienia"],
    libraryTitle: ["Wspólna", "biblioteka"],
    library: "Biblioteka",
    libraryEmpty: "Na twoim poziomie nie ma jeszcze artykułów.",
    libraryFailed: "Lichtpuntje nie może teraz otworzyć biblioteki. Spróbuj później.",
    choiceNames: {
      target: "Język czytania",
      language: "Twój język",
      level: "Poziom",
      style: "Styl pisania",
      length: "Długość artykułu",
      topics: "Ulubione tematy",
    },
    reminderNames: { morning: "Poranna wiadomość", evening: "Wieczorna wiadomość" },
    reminderOff: "Bez wiadomości",
    reminderFailed: "Lichtpuntje nie może wysyłać powiadomień na ten telefon. Sprawdź ustawienia powiadomień w telefonie.",
    next: "Dalej",
    levels: {
      A1: "Początkujący",
      A2: "Podstawowy",
      B1: "Średnio zaawansowany",
      B2: "Wyższy średnio zaawansowany",
      C1: "Zaawansowany",
    },
    styles: { relaxed: "Na luzie", neutral: "Neutralny", playful: "Zabawny", "hype-man": "Hype-man" },
    lengths: { short: "Krótki", medium: "Średni", long: "Długi" },
    words: (count) => `${count} ${plural(count, wordForms)}`,
    topics: {
      "fun-facts": "Ciekawostki",
      music: "Muzyka",
      animals: "Zwierzęta",
      science: "Nauka",
      plants: "Rośliny",
      food: "Jedzenie",
    },
    greetings: { morning: ["Dzień", "dobry"], afternoon: ["Dzień", "dobry"], evening: ["Dobry", "wieczór"] },
    todayTitle: ["Dzisiejszy", "temat"],
    surprise: "Zaskocz mnie",
    writingTitle: ["Jedną", "chwilę"],
    warmUpTitle: ["Na", "rozgrzewkę"],
    failedTitle: ["Spróbujmy", "jeszcze raz"],
    limitTitle: ["Do", "jutra"],
    retry: "Spróbuj ponownie",
    oneMore: "Jeszcze jeden?",
    readArticle: "Czytaj artykuł",
    home: "Start",
    locale: "pl-PL",
    photo: "Zdjęcie",
    source: "Źródło",
    save: "Zapisz słowo",
    like: "Lubię ten artykuł",
    translation: "Tłumaczenie",
    tooEasy: "Za łatwe",
    tooHard: "Za trudne",
    levelNow: (level) => `Twój poziom to teraz ${level}.`,
    saved: "Zapisano",
    close: "Zamknij",
    practiceWords: (count) => `Ćwicz ${count} ${plural(count, wordForms)}`,
    trickyWords: "Powtórz trudne słowa",
    grades: { again: "Jeszcze raz", hard: "Trudne", good: "Dobrze", easy: "Łatwe" },
    streakDays: (count) => `${count} ${plural(count, dayForms)}`,
    daysInARow: "z rzędu",
    daysLearned: (count) => `${count} ${plural(count, dayForms)} nauki`,
    voices: {
      calm: {
        encouragement: "Prawie! Następnym razem się uda.",
        doneTitle: ["Dobra", "robota"],
        welcomeBack: ["Miło, że", "wracasz"],
      },
      hype: {
        encouragement: "Tak blisko! Następnym razem to słowo będzie twoje!",
        doneTitle: ["Ale", "czad"],
        welcomeBack: ["Patrzcie, kto", "wrócił"],
      },
    },
  },
  landing: {
    title: ["Czytaj po hiszpańsku lub niderlandzku", "na swoim poziomie"],
    lead: "Każdego dnia Lichtpuntje zmienia prawdziwe wiadomości w trzy krótkie artykuły po hiszpańsku lub niderlandzku, na twoim poziomie. Stuknij słowo, aby dostać pomoc, a potem ćwicz słowa, które zapiszesz.",
    proof: "Za darmo i bez reklam.",
    start: "Zacznij czytać",
    sample: {
      lang: "es",
      title: "Buenas noticias para la ballena azul",
      before: "Cada año nadan más ",
      word: "ballenas",
      after: " en el océano.",
      gloss: "wieloryby",
    },
    newestHeading: "Przeczytaj teraz",
    readMore: "Czytaj dalej",
    stepsHeading: "Jak to działa",
    steps: [
      "Wybierz swój poziom, od A1 do C1, i tematy, które lubisz.",
      "Czytaj do trzech krótkich artykułów dziennie, każdy oparty na prawdziwej wiadomości lub stronie z Wikipedii.",
      "Stuknij słowo, aby zobaczyć jego znaczenie, zapisz je i ćwicz w krótkich rundach.",
    ],
    faqHeading: "Pytania",
    faq: [
      {
        question: "Dla kogo to jest?",
        answer: "Dla dorosłych, którzy uczą się hiszpańskiego lub niderlandzkiego i chcą czytać prawdziwe teksty między lekcjami.",
      },
      {
        question: "W jakich językach działa aplikacja?",
        answer:
          "Angielski, niderlandzki, niemiecki, francuski, hiszpański, włoski, portugalski, polski, turecki lub ukraiński. Twój język objaśnia słowa i wyświetla ekrany.",
      },
      {
        question: "Czy muszę ją instalować?",
        answer: "Nie. Działa w przeglądarce. Dodaj ją do ekranu początkowego, aby dostawać przypomnienie rano lub wieczorem.",
      },
      {
        question: "Ile to kosztuje?",
        answer: "Nic. Lichtpuntje to darmowy projekt hobbystyczny, bez reklam i bez płatnego planu.",
      },
      {
        question: "Co się dzieje z moimi danymi?",
        answer: "Twoje artykuły i słowa zostają na twoim urządzeniu. Strona o prywatności wymienia to niewiele, co przechowuje serwer.",
      },
    ],
    privacy: "Prywatność",
  },
  privacy: {
    title: ["Twoja", "prywatność"],
    updated: "Ostatnia zmiana: 9 grudnia 2026 r.",
    contact: "Pytania o twoje dane? Napisz na",
    sections: [
      {
        heading: "Co przechowuje serwer",
        lines: [
          "Twój adres e-mail i hasło, zapisane jako hash, aby umożliwić logowanie.",
          "Ile artykułów i podpowiedzi do słów wykorzystujesz każdego dnia, na potrzeby dziennych limitów.",
          "Przeczytane artykuły i czas ich przeczytania, twoje polubienia, oceny „za łatwe” i „za trudne” oraz dni nauki.",
          "Każdy artykuł, który pisze Lichtpuntje, trafia do wspólnej biblioteki, którą każdy może czytać, także bez konta. Nie widać w niej, kto o niego poprosił.",
          "Jeśli włączysz przypomnienia: adres push twojej przeglądarki, godziny przypomnień i twoją strefę czasową.",
        ],
      },
      {
        heading: "Co zostaje na twoim urządzeniu",
        lines: ["Twoje ustawienia, zapisane słowa i postępy w ćwiczeniach zostają w tej przeglądarce. Serwer ich nie przechowuje."],
      },
      {
        heading: "Gdzie to działa",
        lines: [
          "Serwer i jego baza danych działają w AWS Amplify w Irlandii, w UE. AWS wysyła też e-maile do logowania.",
          "Nie ma reklam, analityki ani śledzących plików cookie. Twój token logowania zostaje w pamięci twojej przeglądarki.",
        ],
      },
      {
        heading: "Kto jeszcze dostaje dane",
        lines: [
          "Google Gemini pisze artykuły i podpowiedzi do słów. Dostaje twój poziom, języki, styl pisania, temat i do pięciu zapisanych słów. Nie dostaje twojego adresu e-mail. Lichtpuntje korzysta z darmowego API Gemini, więc Google może używać tego tekstu do ulepszania swoich produktów.",
          "Artykuły powstają na podstawie publicznych serwisów informacyjnych i Wikipedii. Ich zdjęcia ładują się z tych stron, więc te strony widzą twój adres IP.",
          "Przypomnienia przechodzą przez usługę push twojej przeglądarki, na przykład Google, Apple lub Mozilla.",
          "Timer Cloudflare prosi serwer o wysłanie zaplanowanych przypomnień. Nie dostaje żadnych danych osobowych.",
        ],
      },
      {
        heading: "Twoje wybory",
        lines: [
          "Usuń konto w Ustawieniach. To od razu usuwa wszystkie twoje dane z serwera i czyści to urządzenie. Artykuły we wspólnej bibliotece zostają, bez powiązania z tobą.",
          "Wyłącz przypomnienia w Ustawieniach, aby usunąć swój adres push.",
        ],
      },
    ],
  },
};
