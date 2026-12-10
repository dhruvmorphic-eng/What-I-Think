import { tagSlug } from './tags.ts';

type Post = { id: string; data: { tags: string[]; date: Date; draft?: boolean } };

// A shared niche topic is more useful than a shared site-wide tag such as AI.
// Calculate weights from the published collection so new topics work automatically.
export function relatedPosts<T extends Post>(current: T, collection: T[], limit = 3): T[] {
  const posts = collection.filter((post) => !post.data.draft);
  const tagsFor = (post: T) => new Set(post.data.tags.map(tagSlug));
  const currentTags = tagsFor(current);
  const frequencies = new Map<string, number>();
  for (const post of posts) {
    for (const tag of tagsFor(post)) frequencies.set(tag, (frequencies.get(tag) ?? 0) + 1);
  }
  return posts.filter((post) => post.id !== current.id)
    .map((post) => ({ post, score: [...tagsFor(post)].reduce((score, tag) =>
      score + (currentTags.has(tag) ? 1 / frequencies.get(tag)! : 0), 0) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.post.data.date.valueOf() - a.post.data.date.valueOf() || a.post.id.localeCompare(b.post.id))
    .slice(0, Math.max(0, limit)).map(({ post }) => post);
}
