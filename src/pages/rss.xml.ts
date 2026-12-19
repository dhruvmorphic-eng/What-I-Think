import { feedXml } from '../lib/feed';

export const GET = async () =>
  new Response(await feedXml(), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
