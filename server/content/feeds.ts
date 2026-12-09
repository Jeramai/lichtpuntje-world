import type { Topic } from "../../shared/article";
import type { TargetLanguage } from "../../shared/languages";

// A feed with `only` is in that language and feeds no other target.
type TopicSource = { kind: "rss"; url: string; only?: TargetLanguage } | { kind: "wikipedia-dyk" };

const TOPIC_SOURCES: Record<Topic, TopicSource[]> = {
  "fun-facts": [{ kind: "wikipedia-dyk" }],
  music: [
    { kind: "rss", url: "https://feeds.npr.org/1039/rss.xml" },
    { kind: "rss", url: "https://www.nu.nl/rss/Muziek", only: "nl" },
    { kind: "rss", url: "https://feeds.nos.nl/nosnieuwscultuurenmedia", only: "nl" },
  ],
  animals: [
    { kind: "rss", url: "https://www.goodnewsnetwork.org/category/news/animals/feed/" },
    { kind: "rss", url: "https://www.nu.nl/rss/Dieren", only: "nl" },
  ],
  science: [
    { kind: "rss", url: "https://www.sciencedaily.com/rss/top/science.xml" },
    { kind: "rss", url: "https://www.goodnewsnetwork.org/category/news/science/feed/" },
    { kind: "rss", url: "https://www.scientias.nl/feed/", only: "nl" },
  ],
  plants: [
    { kind: "rss", url: "https://www.sciencedaily.com/rss/plants_animals/botany.xml" },
    { kind: "rss", url: "https://www.goodnewsnetwork.org/category/news/earth/feed/" },
    { kind: "rss", url: "https://www.sciencedaily.com/rss/plants_animals.xml" },
  ],
  food: [
    { kind: "rss", url: "https://www.thekitchn.com/main.rss" },
    { kind: "rss", url: "https://feeds.nos.nl/nosnieuwscultuurenmedia", only: "nl" },
  ],
};

export const topicSources = (topic: Topic, target: TargetLanguage) =>
  TOPIC_SOURCES[topic].filter((source) => source.kind !== "rss" || !source.only || source.only === target);
