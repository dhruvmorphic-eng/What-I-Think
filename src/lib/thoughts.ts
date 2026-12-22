import type { CollectionEntry } from 'astro:content';
import { tagSlug } from './tags';
type Post = CollectionEntry<'posts'>;

// each subject has one colour, used for its underline, its page and its post header
export const TONES = [
  { tone: 'work', label: 'jobs', tag: 'jobs' },
  { tone: 'startups', label: 'startups', tag: 'startups' },
  { tone: 'next', label: 'what comes next', tag: 'singularity' },
  { tone: 'build', label: 'building things', tag: 'vibe-coding' },
  { tone: 'security', label: 'security', tag: 'cybersecurity' },
  { tone: 'india', label: 'India', tag: 'india' },
];
// first match wins
const RULES: [string, string[]][] = [
  ['india', ['india', 'politics']],
  ['security', ['quantum', 'cybersecurity', 'encryption']],
  ['build', ['claude', 'open-source']],
  ['next', ['ai-safety', 'china']],
  ['work', ['jobs', 'education']],
  ['startups', ['startups', 'cursor']],
];
export function toneOf(post: Post): string {
  const tags = post.data.tags.map(tagSlug);
  return RULES.find(([, any]) => any.some((t) => tags.includes(t)))?.[0] ?? 'next';
}
export const thinkOf = (post: Post) => post.data.think ?? post.data.title;
export const day = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
