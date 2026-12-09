// Vercel function: POST /api/subscribe. Logic lives in _subscribe-core.js.
import { subscribe } from './_subscribe-core.js';

export const POST = (req) => subscribe(req, process.env);
