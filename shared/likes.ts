import { type FollowUp, type Topic, TOPICS } from "./article";

const LIKES_IN_SURPRISE = 20;

export type LikedArticle = { id: string; topic: Topic; createdAt: string; liked?: boolean; followUp?: FollowUp; followUpOf?: string };

// Every recent like adds its topic once more, so liked topics come up more often.
export function surprisePool(favourites: readonly Topic[], articles: readonly LikedArticle[]): readonly Topic[] {
  const liked = newestFirst(articles)
    .filter((article) => article.liked)
    .slice(0, LIKES_IN_SURPRISE)
    .map((article) => article.topic);
  const pool = [...favourites, ...liked];
  return pool.length ? pool : TOPICS;
}

export function nextFollowUp<A extends LikedArticle>(articles: readonly A[]): (A & { followUp: FollowUp }) | undefined {
  return newestFirst(articles).find((article): article is A & { followUp: FollowUp } =>
    Boolean(article.liked && article.followUp && !followUpRead(articles, article.id)),
  );
}

export const followUpRead = (articles: readonly LikedArticle[], id: string) => articles.some((article) => article.followUpOf === id);

const newestFirst = <A extends LikedArticle>(articles: readonly A[]) =>
  [...articles].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
