import type { APIRoute } from 'astro';
import { postImage } from '../../og/render';

// the brand page's own link preview
export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await postImage({ think: 'a blog needs one font and four colours', date: 'Dhruv Pradeep, thinking out loud' })), { headers: { 'Content-Type': 'image/png' } });
