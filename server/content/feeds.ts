import type { Topic } from "../../shared/article";

export type TopicSource = { kind: "rss"; url: string } | { kind: "wikipedia-dyk" };

export const TOPIC_SOURCES: Record<Topic, TopicSource[]> = {
  "fun-facts": [{ kind: "wikipedia-dyk" }],
  music: [
    { kind: "rss", url: "https://feeds.npr.org/1039/rss.xml" },
    { kind: "rss", url: "https://www.nu.nl/rss/Muziek" },
    { kind: "rss", url: "https://feeds.nos.nl/nosnieuwscultuurenmedia" },
  ],
  animals: [
    { kind: "rss", url: "https://www.goodnewsnetwork.org/category/news/animals/feed/" },
    { kind: "rss", url: "https://www.nu.nl/rss/Dieren" },
  ],
  science: [
    { kind: "rss", url: "https://www.sciencedaily.com/rss/top/science.xml" },
    { kind: "rss", url: "https://www.goodnewsnetwork.org/category/news/science/feed/" },
    { kind: "rss", url: "https://www.scientias.nl/feed/" },
  ],
  plants: [
    { kind: "rss", url: "https://www.sciencedaily.com/rss/plants_animals/botany.xml" },
    { kind: "rss", url: "https://www.goodnewsnetwork.org/category/news/earth/feed/" },
    { kind: "rss", url: "https://www.sciencedaily.com/rss/plants_animals.xml" },
  ],
  food: [
    { kind: "rss", url: "https://www.thekitchn.com/main.rss" },
    { kind: "rss", url: "https://feeds.nos.nl/nosnieuwscultuurenmedia" },
  ],
};
