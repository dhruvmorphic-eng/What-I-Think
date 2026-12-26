// Shared structured-data pieces (schema.org), so search engines and AI answer
// engines see one consistent author, site and blog across every page.
export const SITE = 'https://whatithink.blog/';
export const SITE_NAME = 'What I Think Blog';
export const SITE_DESCRIPTION = 'What I Think Blog (whatithink.blog) is Dhruv Pradeep’s personal blog about AI tools, startups and work, with hands-on reviews, essays and sources.';
export const PERSON_ID = 'https://dhruvpradeep.in/#person';
export const AUTHOR_URL = `${SITE}dhruv-pradeep/`;
export const WEBSITE_ID = `${SITE}#website`;
export const BLOG_ID = `${SITE}#blog`;

export const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Dhruv Pradeep',
  url: AUTHOR_URL,
  mainEntityOfPage: { '@id': AUTHOR_URL },
  description: 'Dhruv Pradeep is a founder and writer from Bengaluru, India. He is the co-founder and CEO of Cnvrted and the author of What I Think Blog, a personal blog about AI, technology and the news.',
  jobTitle: 'Co-founder & CEO',
  worksFor: { '@type': 'Organization', name: 'Cnvrted', url: 'https://www.cnvrted.com/' },
  // one photo in the shapes search results use: portrait, square and wide
  image: [['dhruv-pradeep-960', 1200], ['dhruv-pradeep-square', 960], ['dhruv-pradeep-wide', 540]].map(([file, height]) => ({
    '@type': 'ImageObject', url: `${SITE}images/${file}.webp`, contentUrl: `${SITE}images/${file}.webp`, width: 960, height, caption: 'Dhruv Pradeep',
  })),
  homeLocation: { '@type': 'Place', name: 'Bengaluru, India' },
  knowsAbout: ['Artificial intelligence', 'AI agents', 'Startups'],
  sameAs: [
    'https://dhruvpradeep.in/',
    'https://www.cnvrted.com/dhruv-pradeep',
    'https://www.linkedin.com/in/dhruvprad/',
    'https://github.com/dhruvmorphic-eng',
    'https://x.com/dhruvprad',
    'https://www.instagram.com/dhruvprad/',
    'https://medium.com/@dhruvpradeep',
    'https://www.crunchbase.com/person/dhruv-pradeep',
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
