import type { UiLanguage } from "../../shared/languages";

export const CONTACT = "jeramaiqfaber+lichtpuntje@gmail.com";

type Section = { heading: string; lines: string[] };
type PrivacyCopy = { title: [string, string]; updated: string; contact: string; sections: Section[] };

export const PRIVACY: Record<UiLanguage, PrivacyCopy> = {
  en: {
    title: ["Your", "privacy"],
    updated: "Last changed on 9 December 2026.",
    contact: "Questions about your data? Email",
    sections: [
      {
        heading: "What the server keeps",
        lines: [
          "Your email address and your password, stored as a hash, so you can sign in.",
          "How many articles and word helps you used each day, for the daily limits.",
          "The articles you read and when, your likes, your easy and hard votes, and the days you learned.",
          "Each article that Lichtpuntje writes goes into a shared library that anyone can read, also without an account. It does not show who asked for it.",
          "If you turn on reminders: the push address of your browser, your reminder times and your time zone.",
        ],
      },
      {
        heading: "What stays on your device",
        lines: ["Your settings, your saved words and your practice progress stay in this browser. The server does not keep them."],
      },
      {
        heading: "Where it is",
        lines: [
          "The server and its database run on AWS Amplify in Ireland, in the EU. AWS also sends the sign-in emails.",
          "There are no ads, no analytics and no tracking cookies. Your sign-in token stays in the storage of your browser.",
        ],
      },
      {
        heading: "Who else gets data",
        lines: [
          "Google Gemini writes the articles and the word help. It gets your level, languages, writing style, topic and up to five saved words. It does not get your email address. Lichtpuntje uses the free Gemini API, so Google can use this text to improve its products.",
          "Articles start from public news sites and Wikipedia. Their images load from those sites, so the sites see your IP address.",
          "Reminders go through the push service of your browser, for example Google, Apple or Mozilla.",
          "A Cloudflare timer asks the server to send due reminders. It gets no personal data.",
        ],
      },
      {
        heading: "Your choices",
        lines: [
          "Delete your account in Settings. This removes all your server data at once and clears this device. The articles in the shared library stay, without a link to you.",
          "Turn off reminders in Settings to remove your push address.",
        ],
      },
    ],
  },
  nl: {
    title: ["Jouw", "privacy"],
    updated: "Laatst gewijzigd op 9 december 2026.",
    contact: "Vragen over je gegevens? Mail naar",
    sections: [
      {
        heading: "Wat de server bewaart",
        lines: [
          "Je e-mailadres en je wachtwoord, als hash, zodat je kunt inloggen.",
          "Hoeveel artikelen en woordhulp je per dag gebruikte, voor de daglimieten.",
          "Welke artikelen je las en wanneer, je likes, je stemmen voor makkelijk en moeilijk, en de dagen dat je leerde.",
          "Elk artikel dat Lichtpuntje schrijft, komt in een gedeelde bibliotheek die iedereen kan lezen, ook zonder account. Er staat niet bij wie erom vroeg.",
          "Als je herinneringen aanzet: het pushadres van je browser, je tijden en je tijdzone.",
        ],
      },
      {
        heading: "Wat op je apparaat blijft",
        lines: ["Je instellingen, bewaarde woorden en oefenvoortgang blijven in deze browser. De server bewaart ze niet."],
      },
      {
        heading: "Waar het staat",
        lines: [
          "De server en de database draaien op AWS Amplify in Ierland, in de EU. AWS verstuurt ook de inlogmails.",
          "Er zijn geen advertenties, geen analytics en geen trackingcookies. Je inlogtoken blijft in de opslag van je browser.",
        ],
      },
      {
        heading: "Wie nog meer gegevens krijgt",
        lines: [
          "Google Gemini schrijft de artikelen en de woordhulp. Gemini krijgt je niveau, talen, schrijfstijl, onderwerp en tot vijf bewaarde woorden. Gemini krijgt je e-mailadres niet. Lichtpuntje gebruikt de gratis Gemini API, dus Google mag deze tekst gebruiken om zijn producten te verbeteren.",
          "Artikelen beginnen bij openbare nieuwssites en Wikipedia. Hun afbeeldingen laden van die sites, dus die sites zien je IP-adres.",
          "Herinneringen gaan via de pushdienst van je browser, bijvoorbeeld Google, Apple of Mozilla.",
          "Een Cloudflare-timer vraagt de server om herinneringen te sturen. Die timer krijgt geen persoonsgegevens.",
        ],
      },
      {
        heading: "Jouw keuzes",
        lines: [
          "Verwijder je account bij Instellingen. Dat wist al je gegevens op de server meteen en maakt dit apparaat leeg. De artikelen in de gedeelde bibliotheek blijven, zonder link naar jou.",
          "Zet herinneringen uit bij Instellingen om je pushadres te wissen.",
        ],
      },
    ],
  },
};
