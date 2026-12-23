// "Open Source" -> "open-source"
// A topic page with a single post repeats that post, so search engines are asked to skip it.
// It joins Google and the sitemap by itself once a second post uses the tag.
export const isThinTopic = (count: number) => count < 2;

export const tagSlug = (t: string) => t.trim().toLowerCase().replace(/^#/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
