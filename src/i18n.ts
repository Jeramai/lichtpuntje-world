import { useEffect } from "react";
import type { Length, Level, Style, Topic } from "../shared/article";
import type { LanguageCode, UiLanguage } from "../shared/languages";
import type { ReminderKind } from "../shared/reminder";
import type { SettingChoice } from "./onboarding/ProfileOptions";

export type GradeName = "again" | "hard" | "good" | "easy";
export type SignInError = "wrongPassword" | "notVerified" | "shortPassword" | "offline" | "failed";
type Voice = { encouragement: string; doneTitle: [string, string]; welcomeBack: [string, string] };

type Strings = {
  back: string;
  done: string;
  email: string;
  password: string;
  showPassword: string;
  hidePassword: string;
  signIn: Record<"signIn" | "signUp", string>;
  signInSwitch: Record<"signIn" | "signUp", string>;
  signInTitles: Record<"signIn" | "signUp", [string, string]>;
  signInErrors: Record<SignInError, string>;
  verifyTitle: [string, string];
  verifySent: (email: string) => string;
  verifyResent: string;
  verifyDone: string;
  verifyResend: string;
  verifyConfirmed: string;
  privacy: string;
  signOut: string;
  deleteAccount: string;
  deleteWarning: string;
  deleteConfirm: string;
  deleteFailed: string;
  homeScreenTitle: [string, string];
  homeScreenSteps: [string, string, string];
  targetTitle: [string, string];
  languageTitle: [string, string];
  levelTitle: [string, string];
  styleTitle: [string, string];
  lengthTitle: [string, string];
  topicsTitle: [string, string];
  reminderTitles: Record<ReminderKind, [string, string]>;
  settingsTitle: [string, string];
  libraryTitle: [string, string];
  library: string;
  libraryEmpty: string;
  libraryFailed: string;
  appTitle: [string, string];
  choiceNames: Record<SettingChoice, string>;
  reminderNames: Record<ReminderKind, string>;
  reminderOff: string;
  reminderFailed: string;
  next: string;
  levels: Record<Level, string>;
  styles: Record<Style, string>;
  lengths: Record<Length, string>;
  words: (count: number) => string;
  topics: Record<Topic, string>;
  todayTitle: [string, string];
  surprise: string;
  writingTitle: [string, string];
  warmUpTitle: [string, string];
  failedTitle: [string, string];
  limitTitle: [string, string];
  retry: string;
  oneMore: string;
  readArticle: string;
  home: string;
  locale: string;
  photo: string;
  source: string;
  save: string;
  like: string;
  translation: string;
  tooEasy: string;
  tooHard: string;
  levelNow: (level: string) => string;
  saved: string;
  close: string;
  practiceWords: (count: number) => string;
  trickyWords: string;
  grades: Record<GradeName, string>;
  streakDays: (count: number) => string;
  daysInARow: string;
  daysLearned: (count: number) => string;
  voices: { calm: Voice; hype: Voice };
};

const en: Strings = {
  back: "Back",
  done: "Start reading",
  email: "Email",
  password: "Password",
  showPassword: "Show password",
  hidePassword: "Hide password",
  signIn: { signIn: "Sign in", signUp: "Create account" },
  signInSwitch: { signIn: "I already have an account", signUp: "I am new here" },
  signInTitles: { signIn: ["Welcome", "back"], signUp: ["Create", "an account"] },
  signInErrors: {
    wrongPassword: "The email or password is not correct.",
    notVerified: "Open the link in the email first.",
    shortPassword: "Use a password of 8 or more characters.",
    offline: "Lichtpuntje cannot connect. Try again.",
    failed: "That did not work. Try again.",
  },
  verifyTitle: ["Check your", "email"],
  verifySent: (email) => `We sent a link to ${email}. Open it, then come back here.`,
  verifyResent: "We sent a new link.",
  verifyDone: "I opened the link",
  verifyResend: "Send the link again",
  verifyConfirmed: "Your email is confirmed. Sign in.",
  privacy: "Privacy",
  signOut: "Sign out",
  deleteAccount: "Delete account",
  deleteWarning:
    "This deletes your account and all that Lichtpuntje keeps about you, also the articles and words on this device. You cannot undo it.",
  deleteConfirm: "Delete for good",
  deleteFailed: "The account is not deleted. Try again.",
  homeScreenTitle: ["Add to", "Home Screen"],
  homeScreenSteps: ["Tap the Share button below.", "Choose “Add to Home Screen”.", "Open Lichtpuntje from your Home Screen."],
  targetTitle: ["Reading", "language"],
  languageTitle: ["Your", "language"],
  levelTitle: ["Your", "level"],
  styleTitle: ["Writing", "style"],
  lengthTitle: ["Article", "length"],
  topicsTitle: ["Favourite", "topics"],
  reminderTitles: { morning: ["Morning", "message"], evening: ["Evening", "message"] },
  settingsTitle: ["Your", "settings"],
  libraryTitle: ["The", "library"],
  library: "Library",
  libraryEmpty: "There are no articles at your level yet.",
  libraryFailed: "Lichtpuntje cannot open the library now. Try again later.",
  appTitle: ["App", "language"],
  choiceNames: {
    target: "Reading language",
    app: "App language",
    level: "Level",
    style: "Writing style",
    length: "Article length",
    topics: "Favourite topics",
  },
  reminderNames: { morning: "Morning message", evening: "Evening message" },
  reminderOff: "No message",
  reminderFailed: "Lichtpuntje cannot send notifications to this phone. Check the notification settings of your phone.",
  next: "Next",
  levels: { A1: "Beginner", A2: "Elementary", B1: "Intermediate", B2: "Upper intermediate", C1: "Advanced" },
  styles: { relaxed: "Relaxed", neutral: "Neutral", playful: "Playful", "hype-man": "Hype-man" },
  lengths: { short: "Short", medium: "Medium", long: "Long" },
  words: (count) => `${count} words`,
  topics: {
    "fun-facts": "Fun facts",
    music: "Music",
    animals: "Animals",
    science: "Science",
    plants: "Plants",
    food: "Food",
  },
  todayTitle: ["Today's", "topic"],
  surprise: "Surprise me",
  writingTitle: ["One", "moment"],
  warmUpTitle: ["Warm", "up"],
  failedTitle: ["Let's try", "again"],
  limitTitle: ["See you", "tomorrow"],
  retry: "Try again",
  oneMore: "One more?",
  readArticle: "Read the article",
  home: "Home",
  locale: "en-GB",
  photo: "Photo",
  source: "Source",
  save: "Save word",
  like: "Like this article",
  translation: "Translation",
  tooEasy: "Too easy",
  tooHard: "Too hard",
  levelNow: (level) => `Your level is now ${level}.`,
  saved: "Saved",
  close: "Close",
  practiceWords: (count) => `Practice ${count} ${count === 1 ? "word" : "words"}`,
  trickyWords: "Review your tricky words",
  grades: { again: "Again", hard: "Hard", good: "Good", easy: "Easy" },
  streakDays: (count) => `${count} ${count === 1 ? "day" : "days"}`,
  daysInARow: "in a row",
  daysLearned: (count) => `${count} ${count === 1 ? "day" : "days"} learned`,
  voices: {
    calm: {
      encouragement: "Almost! You will get this one next time.",
      doneTitle: ["Well", "done"],
      welcomeBack: ["Glad you are", "back"],
    },
    hype: {
      encouragement: "So close! Next time this one is yours!",
      doneTitle: ["You", "crushed it"],
      welcomeBack: ["Look who", "is back"],
    },
  },
};

const nl: Strings = {
  back: "Terug",
  done: "Begin met lezen",
  email: "E-mail",
  password: "Wachtwoord",
  showPassword: "Wachtwoord tonen",
  hidePassword: "Wachtwoord verbergen",
  signIn: { signIn: "Inloggen", signUp: "Account maken" },
  signInSwitch: { signIn: "Ik heb al een account", signUp: "Ik ben nieuw" },
  signInTitles: { signIn: ["Welkom", "terug"], signUp: ["Maak een", "account"] },
  signInErrors: {
    wrongPassword: "Het e-mailadres of wachtwoord klopt niet.",
    notVerified: "Open eerst de link in de e-mail.",
    shortPassword: "Kies een wachtwoord van 8 tekens of meer.",
    offline: "Lichtpuntje kan geen verbinding maken. Probeer het opnieuw.",
    failed: "Dat lukte niet. Probeer het opnieuw.",
  },
  verifyTitle: ["Check je", "e-mail"],
  verifySent: (email) => `We hebben een link gestuurd naar ${email}. Open de link en kom dan terug.`,
  verifyResent: "We hebben een nieuwe link gestuurd.",
  verifyDone: "Ik heb de link geopend",
  verifyResend: "Stuur de link opnieuw",
  verifyConfirmed: "Je e-mailadres is bevestigd. Log in.",
  privacy: "Privacy",
  signOut: "Uitloggen",
  deleteAccount: "Account verwijderen",
  deleteWarning:
    "Dit verwijdert je account en alles wat Lichtpuntje over je bewaart, ook de artikelen en woorden op dit apparaat. Je kunt dit niet ongedaan maken.",
  deleteConfirm: "Definitief verwijderen",
  deleteFailed: "Het account is niet verwijderd. Probeer het opnieuw.",
  homeScreenTitle: ["Zet op je", "beginscherm"],
  homeScreenSteps: ["Tik hieronder op de deelknop.", "Kies “Zet op beginscherm”.", "Open Lichtpuntje vanaf je beginscherm."],
  targetTitle: ["Lees", "taal"],
  languageTitle: ["Jouw", "taal"],
  levelTitle: ["Jouw", "niveau"],
  styleTitle: ["Schrijf", "stijl"],
  lengthTitle: ["Lengte van", "artikelen"],
  topicsTitle: ["Favoriete", "onderwerpen"],
  reminderTitles: { morning: ["Ochtend-", "bericht"], evening: ["Avond-", "bericht"] },
  settingsTitle: ["Jouw", "instellingen"],
  libraryTitle: ["De", "bibliotheek"],
  library: "Bibliotheek",
  libraryEmpty: "Er zijn nog geen artikelen op jouw niveau.",
  libraryFailed: "Lichtpuntje kan de bibliotheek nu niet openen. Probeer het later opnieuw.",
  appTitle: ["Taal van", "de app"],
  choiceNames: {
    target: "Leestaal",
    app: "Taal van de app",
    level: "Niveau",
    style: "Schrijfstijl",
    length: "Artikellengte",
    topics: "Onderwerpen",
  },
  reminderNames: { morning: "Ochtendbericht", evening: "Avondbericht" },
  reminderOff: "Geen bericht",
  reminderFailed: "Lichtpuntje kan geen meldingen sturen naar deze telefoon. Kijk bij de instellingen voor meldingen van je telefoon.",
  next: "Volgende",
  levels: { A1: "Beginner", A2: "Basis", B1: "Gemiddeld", B2: "Gevorderd", C1: "Vergevorderd" },
  styles: { relaxed: "Ontspannen", neutral: "Neutraal", playful: "Speels", "hype-man": "Hype-man" },
  lengths: { short: "Kort", medium: "Middel", long: "Lang" },
  words: (count) => `${count} woorden`,
  topics: {
    "fun-facts": "Leuke weetjes",
    music: "Muziek",
    animals: "Dieren",
    science: "Wetenschap",
    plants: "Planten",
    food: "Eten",
  },
  todayTitle: ["Onderwerp", "van vandaag"],
  surprise: "Verras me",
  writingTitle: ["Even", "geduld"],
  warmUpTitle: ["Even", "opwarmen"],
  failedTitle: ["We proberen", "het opnieuw"],
  limitTitle: ["Tot", "morgen"],
  retry: "Probeer opnieuw",
  oneMore: "Nog eentje?",
  readArticle: "Lees het artikel",
  home: "Naar start",
  locale: "nl-NL",
  photo: "Foto",
  source: "Bron",
  save: "Woord opslaan",
  like: "Vind ik leuk",
  translation: "Vertaling",
  tooEasy: "Te makkelijk",
  tooHard: "Te moeilijk",
  levelNow: (level) => `Je niveau is nu ${level}.`,
  saved: "Opgeslagen",
  close: "Sluiten",
  practiceWords: (count) => `Oefen ${count} ${count === 1 ? "woord" : "woorden"}`,
  trickyWords: "Herhaal je lastige woorden",
  grades: { again: "Opnieuw", hard: "Moeilijk", good: "Goed", easy: "Makkelijk" },
  streakDays: (count) => `${count} ${count === 1 ? "dag" : "dagen"}`,
  daysInARow: "op rij",
  daysLearned: (count) => `${count} ${count === 1 ? "dag" : "dagen"} geleerd`,
  voices: {
    calm: {
      encouragement: "Bijna! Deze pak je de volgende keer!",
      doneTitle: ["Goed", "gedaan"],
      welcomeBack: ["Fijn dat je", "er weer bent"],
    },
    hype: {
      encouragement: "Zo dichtbij! Volgende keer is deze van jou!",
      doneTitle: ["Wat een", "topper"],
      welcomeBack: ["Daar ben je", "weer!"],
    },
  },
};

const uiLanguage = (lang: LanguageCode) => (lang === "nl" ? "nl" : "en");

export function useStrings(lang: LanguageCode): Strings {
  const ui = uiLanguage(lang);
  useEffect(() => {
    document.documentElement.lang = ui;
  }, [ui]);
  return ui === "nl" ? nl : en;
}

export const voiceOf = (strings: Strings, style: Style) => (style === "hype-man" ? strings.voices.hype : strings.voices.calm);

export const deviceLanguage = (): UiLanguage => (navigator.language.toLowerCase().startsWith("nl") ? "nl" : "en");
