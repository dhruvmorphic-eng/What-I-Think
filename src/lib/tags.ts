// "Open Source" -> "open-source"
export const tagSlug = (t: string) => t.trim().toLowerCase().replace(/^#/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
