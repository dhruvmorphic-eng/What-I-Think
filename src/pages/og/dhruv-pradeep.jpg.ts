import type { APIRoute } from 'astro';
import { personImage } from '../../og/render';

// Dhruv's page has his photo on its link preview; a JPEG, because it is mostly photograph
export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await personImage()), { headers: { 'Content-Type': 'image/jpeg' } });
