import { existsSync } from 'node:fs';

// Sources still have usable links when a publisher has no downloadable favicon.
export const sourceIcon = (hostname: string) => existsSync(`public/favicons/${hostname}.webp`)
  ? `/favicons/${hostname}.webp`
  : '/source.svg';
