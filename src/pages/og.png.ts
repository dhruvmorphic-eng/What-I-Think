import type { APIRoute } from 'astro';
import { homeImage } from '../og/render';

export const GET: APIRoute = () =>
  new Response(new Uint8Array(homeImage()), { headers: { 'Content-Type': 'image/png' } });
