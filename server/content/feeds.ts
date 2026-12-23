import type { Topic } from "../../shared/article";
import type { TargetLanguage } from "../../shared/languages";

// A feed with `only` is in that language and feeds no other target.
type TopicSource = { kind: "rss"; url: string; only?: TargetLanguage } | { kind: "wikipedia-dyk" };

// No nu.nl or thekitchn.com: their pages give a server a privacy gate or a 403, never the article.
const TOPIC_SOURCES: Record<Topic, TopicSource[]> = {
  "fun-facts": [{ kind: "wikipedia-dyk" }],
  music: [
    { kind: "rss", url: "https://feeds.npr.org/1039/rss.xml" },
    { kind: "rss", url: "https://www.goodnewsnetwork.org/category/news/arts-leisure/feed/" },
    { kind: "rss", url: "https://feeds.nos.nl/nosnieuwscultuurenmedia", only: "nl" },
  ],
  animals: [
    { kind: "rss", url: "https://www.goodnewsnetwork.org/category/news/animals/feed/" },
    { kind: "rss", url: "https://www.sciencedaily.com/rss/plants_animals/animals.xml" },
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
    { kind: "rss", url: "https://www.goodnewsnetwork.org/tag/food/feed/" },
    { kind: "rss", url: "https://feeds.npr.org/1053/rss.xml" },
    { kind: "rss", url: "https://feeds.nos.nl/nosnieuwscultuurenmedia", only: "nl" },
  ],
};

export const topicSources = (topic: Topic, target: TargetLanguage) =>
  TOPIC_SOURCES[topic].filter((source) => source.kind !== "rss" || !source.only || source.only === target);
