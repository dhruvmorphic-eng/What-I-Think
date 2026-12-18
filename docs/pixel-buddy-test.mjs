// Node 24. Pass hooks/register.tsx from Pixel Buddy 0.2.4 at 3a8a0fe.
// Run only the pinned handler with a simulated clock and recorded UI calls.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { stripTypeScriptTypes } from 'node:module';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const source = readFileSync(process.argv[2], 'utf8');
assert.equal(createHash('sha256').update(source).digest('hex'),
  'be6775726b9956dc2f4c7a20630c971c0818293b2869357c7d9cab66c7c7c3cc');
const code = source.toString();
const section = (start, end) => code.slice(code.indexOf(start), code.indexOf(end, code.indexOf(start)));
const program = [
  code.match(/const DONE_NOTIFY_AFTER_MS = .+/)[0],
  section('async function chirp(', 'async function startCompanion'),
  section("on('session.state'", '// A git push that went through'),
].join('\n');

async function replay(ms, status, muted) {
  let handler, current = 'idle', time = 1000;
  const alerts = [], sounds = [];
  const timer = () => ({ cancel() {} });
  const api = {
    clock: { now: () => time, every: timer },
    store: { get: () => muted },
    audio: { play: ({asset}) => sounds.push(asset) },
    ui: { notify: async text => alerts.push(text) },
  };
  runInNewContext(stripTypeScriptTypes(program), {
    on: (_, fn) => { handler = fn; },
    mood: null, waitingFor: null, word: null, wordTimer: null, doneTimer: null,
    inTurn: false, busySince: 0, read: () => current, update() {}, publish() {},
    setMood: (_, m) => { current = m; }, showDone: () => { current = 'done'; },
  });
  await handler(api, {status: 'busy'}, () => {});
  time += ms;
  await handler(api, {status, waitingFor: 'permission prompt'}, () => {});
  console.log(ms, status, muted ? 'muted' : 'sound on', alerts, sounds);
  const expected = status === 'waiting' || ms >= 10000;
  assert.equal(alerts.length, Number(expected));
  assert.equal(sounds.length, Number(expected && !muted));
}

for (const muted of [false,true]) {
  for (const ms of [9999,10000,10001]) await replay(ms, 'idle', muted);
  await replay(1000, 'waiting', muted);
}
