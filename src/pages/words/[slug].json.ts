import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { wordsIn } from '../../lib/words';

// the meanings for one post, fetched only when a reader looks up a word
export async function getStaticPaths() {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}

export const GET: APIRoute<{ post: CollectionEntry<'posts'> }> = ({ props: { post } }) => new Response(JSON.stringify({
  source: 'WordNet 3.1, Copyright 2011 by Princeton University. https://whatithink.blog/words/LICENSE.txt',
  words: wordsIn([post.data.title, post.data.think, post.data.summary, post.body].join('. ')),
}), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
