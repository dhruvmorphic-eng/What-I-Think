// Shared structured-data pieces (schema.org), so search engines and AI answer
// engines see one consistent author, site and blog across every page.
export const SITE = 'https://whatithink.blog/';
export const SITE_NAME = 'What I Think Blog';
export const SITE_DESCRIPTION = 'What I Think Blog (whatithink.blog) is Dhruv Pradeep’s personal blog about AI tools, startups and work, with hands-on reviews, essays and sources.';
export const PERSON_ID = 'https://dhruvpradeep.in/#person';
export const AUTHOR_URL = `${SITE}about/`;
export const WEBSITE_ID = `${SITE}#website`;
export const BLOG_ID = `${SITE}#blog`;

export const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Dhruv Pradeep',
  url: AUTHOR_URL,
  mainEntityOfPage: { '@id': AUTHOR_URL },
  description: 'Dhruv Pradeep is the author of What I Think Blog, a personal blog about AI, technology and the news, and co-founder and CEO of Cnvrted.',
  jobTitle: 'Co-founder & CEO',
  worksFor: { '@type': 'Organization', name: 'Cnvrted', url: 'https://www.cnvrted.com/' },
  image: { '@type': 'ImageObject', url: `${SITE}images/dhruv-pradeep-960.webp`, width: 960, height: 1200 },
  sameAs: [
    'https://dhruvpradeep.in/',
    'https://www.linkedin.com/in/dhruvprad/',
    'https://github.com/dhruvmorphic-eng',
    'https://x.com/dhruvprad',
  ],
};

export const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  alternateName: ['What I Think', 'whatithink', 'whatithink.blog'],
  url: SITE,
  inLanguage: 'en',
  description: SITE_DESCRIPTION,
  author: { '@id': PERSON_ID },
  publisher: { '@id': PERSON_ID },
};

export const graph = (...nodes: Record<string, unknown>[]) => ({
  '@context': 'https://schema.org',
  '@graph': [website, person, ...nodes],
});

export const wordCount = (body = '') => body.split(/\s+/).filter(Boolean).length;

// Escape HTML-sensitive characters: frontmatter must never terminate a script tag.
export const serializeJsonLd = (value: unknown) => JSON.stringify(value)
  .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

export const breadcrumbs = (items: { name: string; url: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem', position: index + 1, name: item.name, item: item.url,
  })),
});

export const escapeXml = (value: string) => value.replace(/[<>&"']/g, (character) => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
})[character]!);
