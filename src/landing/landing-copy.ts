import type { TargetLanguage, UiLanguage } from "../../shared/languages";

type LandingCopy = {
  title: [string, string];
  lead: string;
  proof: string;
  start: string;
  sample: { lang: TargetLanguage; title: string; before: string; word: string; after: string; gloss: string };
  newestHeading: string;
  readMore: string;
  stepsHeading: string;
  steps: string[];
  faqHeading: string;
  faq: { question: string; answer: string }[];
  privacy: string;
};

export const LANDING: Record<UiLanguage, LandingCopy> = {
  en: {
    title: ["Read Spanish or Dutch", "at your level"],
    lead: "Every day, Lichtpuntje turns real news into three short Spanish or Dutch articles at your level. Tap a word for help, then practise the words you keep.",
    proof: "Free, with no ads.",
    start: "Start reading",
    sample: {
      lang: "es",
      title: "Buenas noticias para la ballena azul",
      before: "Cada año nadan más ",
      word: "ballenas",
      after: " en el océano.",
      gloss: "whales",
    },
    newestHeading: "Read one now",
    readMore: "Read more",
    stepsHeading: "How it works",
    steps: [
      "Choose your level, from A1 to C1, and the topics you like.",
      "Read up to three short articles a day, each based on a real news story or Wikipedia page.",
      "Tap a word to see its meaning, keep it, and practise it in short rounds.",
    ],
    faqHeading: "Questions",
    faq: [
      {
        question: "Who is it for?",
        answer: "Adults who learn Spanish or Dutch and want real reading practice between lessons.",
      },
      {
        question: "Which languages explain the words?",
        answer: "English, Dutch, German, French, Spanish, Italian, Portuguese, Polish, Turkish or Ukrainian.",
      },
      {
        question: "Do I need to install it?",
        answer: "No. It works in your browser. Add it to your home screen to get a morning or evening reminder.",
      },
      {
        question: "What does it cost?",
        answer: "Nothing. Lichtpuntje is a free hobby project with no ads and no paid plan.",
      },
      {
        question: "What happens to my data?",
        answer: "Your articles and words stay on your device. The privacy page lists the little that the server keeps.",
      },
    ],
    privacy: "Privacy",
  },
  nl: {
    title: ["Lees Spaans of Nederlands", "op jouw niveau"],
    lead: "Lichtpuntje maakt van echt nieuws elke dag drie korte artikelen in het Spaans of Nederlands, op jouw niveau. Tik op een woord voor hulp en oefen daarna de woorden die je bewaart.",
    proof: "Gratis, zonder advertenties.",
    start: "Begin met lezen",
    sample: {
      lang: "nl",
      title: "Goed nieuws voor de blauwe vinvis",
      before: "Er zwemmen weer meer ",
      word: "vinvissen",
      after: " in de oceaan.",
      gloss: "fin whales",
    },
    newestHeading: "Lees er nu een",
    readMore: "Lees meer",
    stepsHeading: "Zo werkt het",
    steps: [
      "Kies je niveau, van A1 tot C1, en de onderwerpen die je leuk vindt.",
      "Lees elke dag tot drie korte artikelen, elk gebaseerd op echt nieuws of een Wikipedia-pagina.",
      "Tik op een woord voor de betekenis, bewaar het en oefen het in korte rondes.",
    ],
    faqHeading: "Vragen",
    faq: [
      {
        question: "Voor wie is het?",
        answer: "Volwassenen die Spaans of Nederlands leren en tussen de lessen echt willen lezen.",
      },
      {
        question: "In welke talen leggen de woorden het uit?",
        answer: "Engels, Nederlands, Duits, Frans, Spaans, Italiaans, Portugees, Pools, Turks of Oekraïens.",
      },
      {
        question: "Moet ik iets installeren?",
        answer: "Nee. Het werkt in je browser. Zet het op je beginscherm voor een herinnering in de ochtend of avond.",
      },
      {
        question: "Wat kost het?",
        answer: "Niets. Lichtpuntje is een gratis hobbyproject zonder advertenties en zonder betaald abonnement.",
      },
      {
        question: "Wat gebeurt er met mijn gegevens?",
        answer: "Je artikelen en woorden blijven op je apparaat. De privacypagina noemt het beetje dat de server bewaart.",
      },
    ],
    privacy: "Privacy",
  },
};
