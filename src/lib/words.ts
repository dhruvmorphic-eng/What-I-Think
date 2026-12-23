// The meanings a reader sees after double-clicking a word in a post. Everything is looked up while the
// site builds, in WordNet 3.1 (Princeton University), so no word a reader picks is sent anywhere.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import own from '../data/words.json';

type Kind = 'noun' | 'verb' | 'adj' | 'adv';
/** [headword, kind, how common it is, meanings] */
export type Entry = [string, string, number, string[]];

const NAMES: Record<Kind, string> = { noun: 'noun', verb: 'verb', adj: 'adjective', adv: 'adverb' };
const KINDS = Object.keys(NAMES) as Kind[];
const dict = path.join(path.dirname(createRequire(path.resolve('package.json')).resolve('wordnet-db/package.json')), 'dict');
const lines = (file: string) => readFileSync(path.join(dict, file), 'utf8').split('\n');

// Little grammar words. WordNet only knows them as abbreviations ("it" as information technology), so skip them.
const SMALL = new Set(`a an the and or but nor so yet if of in on at by to as is am are was were be been being i me my mine we us our ours you your yours
he him his she her hers it its they them their theirs who whom whose what which that this these those there here do does did done doing has had have having
can could will would shall should may might must not no than then with for from into onto over under about because while when where why how until till
let also too very just out up off down such any fuck fucked fucking anyone everyone someone nobody somebody anybody everybody something anything nothing`.split(/\s+/));

// endings WordNet's own lookup removes, in its order
const ENDINGS: Record<Kind, [string, string][]> = {
  noun: [['s', ''], ['ses', 's'], ['xes', 'x'], ['zes', 'z'], ['ches', 'ch'], ['shes', 'sh'], ['men', 'man'], ['ies', 'y']],
  verb: [['s', ''], ['ies', 'y'], ['es', 'e'], ['es', ''], ['ed', 'e'], ['ed', ''], ['ing', 'e'], ['ing', '']],
  adj: [['er', ''], ['est', ''], ['er', 'e'], ['est', 'e']],
  adv: [],
};

// words that change shape: "base: forms"
const irregular = (list: string) => new Map(list.trim().split(/\s*,\s*/).flatMap((pair) => {
  const [base, forms] = pair.split(':');
  return forms.trim().split(/\s+/).map((form) => [form, base.trim()] as [string, string]);
}));
const ODD: Partial<Record<Kind, Map<string, string>>> = {
  noun: irregular(`man: men, woman: women, child: children, person: people, foot: feet, tooth: teeth, mouse: mice, life: lives, leaf: leaves,
    knife: knives, wife: wives, half: halves, shelf: shelves, self: selves, crisis: crises, thesis: theses, datum: data, criterion: criteria, analysis: analyses, index: indices`),
  verb: irregular(`arise: arose arisen, become: became, begin: began begun, bet: betting, bite: bit bitten, blow: blew blown, break: broke broken, bring: brought,
    build: built, burn: burnt, buy: bought, catch: caught, choose: chose chosen, come: came, cost: costing, deal: dealt, dig: dug, draw: drew drawn, drink: drank drunk,
    drive: drove driven, eat: ate eaten, fall: fell fallen, feed: fed, feel: felt, fight: fought, find: found, fly: flew flown, forget: forgot forgotten, freeze: froze frozen,
    get: got gotten, give: gave given, go: went gone, grow: grew grown, hang: hung, hear: heard, hide: hid hidden, hold: held, keep: kept, know: knew known, lay: laid,
    lead: led, learn: learnt, leave: left, lend: lent, lie: lying lain, lose: lost, make: made, mean: meant, meet: met, pay: paid, ride: rode ridden, ring: rang rung,
    rise: rose risen, run: ran, say: said, see: saw seen, seek: sought, sell: sold, send: sent, shake: shook shaken, shine: shone, shoot: shot, show: shown, shrink: shrank shrunk,
    sing: sang sung, sink: sank sunk, sit: sat, sleep: slept, speak: spoke spoken, spend: spent, stand: stood, steal: stole stolen, stick: stuck, strike: struck, swim: swam swum,
    take: took taken, teach: taught, tear: tore torn, tell: told, think: thought, throw: threw thrown, understand: understood, wake: woke woken, wear: wore worn, win: won,
    write: wrote written, die: dying, tie: tying, overtake: overtook overtaken`),
  adj: irregular('good: better best, bad: worse worst, far: farther farthest further furthest, many: more most, little: less least'),
};

// our own meanings, for AI words WordNet is too old for and words it reads differently
const OWN = new Map(own.flatMap(({ word, kind, meaning, forms = [] }: { word: string; kind: string; meaning: string; forms?: string[] }) =>
  [word, ...forms].map((form) => [form.toLowerCase(), [word, kind, 1, [meaning]] as Entry] as const)));

type Book = Record<Kind, { offsets: Map<string, number[]>; data: Buffer }>;
let book: Book | undefined;
let common: Map<string, number[]>;
function open(): Book {
  if (book) return book;
  const made = {} as Book;
  for (const kind of KINDS) {
    const offsets = new Map<string, number[]>();
    for (const line of lines(`index.${kind}`)) {
      if (!line || line[0] === ' ') continue;
      const cells = line.trim().split(' ');
      offsets.set(cells[0], cells.slice(-Number(cells[2])).map(Number));
    }
    made[kind] = { offsets, data: readFileSync(path.join(dict, `data.${kind}`)) };
  }
  // how often each sense turned up in WordNet's tagged texts
  common = new Map();
  for (const line of lines('index.sense')) {
    const [key, , sense, count] = line.split(' ');
    if (!count) continue;
    const at = key.indexOf('%');
    const kind = [, 'noun', 'verb', 'adj', 'adv', 'adj'][Number(key[at + 1])];
    const id = `${key.slice(0, at)}/${kind}`;
    if (!common.has(id)) common.set(id, []);
    common.get(id)![Number(sense) - 1] = Number(count);
  }
  return (book = made);
}

function sense(kind: Kind, offset: number) {
  const { data } = open()[kind];
  const line = data.subarray(offset, data.indexOf(10, offset)).toString('utf8');
  const text = line.slice(line.indexOf('| ') + 2).split(/; "/)[0].replace(/^\([^)]*\)\s*/, '').replace(/`/g, '‘').replace(/'(?=\W|$)/g, '’').trim();
  const cells = line.split(' ');
  const names = Array.from({ length: parseInt(cells[3], 16) }, (_, i) => cells[4 + i * 2]);
  return { text: text[0].toUpperCase() + text.slice(1), names };
}

export function lookUp(word: string): Entry[] {
  const form = word.toLowerCase();
  const mine = OWN.get(form);
  if (mine) return [mine];
  // capitals such as "PQC" are abbreviations; only our own list can explain those
  if (SMALL.has(form) || form.length < 2 || /^[A-Z]{2,}s?$/.test(word)) return [];
  const found: Entry[] = [];
  for (const kind of KINDS) {
    const { offsets } = open()[kind];
    const cut = ENDINGS[kind].filter(([end]) => form.endsWith(end) && form.length > end.length + 1).map(([end, put]) => form.slice(0, -end.length) + put);
    // "dropped" and "bigger" double a letter that the base word has once
    const single = cut.filter((b) => /([^aeiou])\1$/.test(b)).map((b) => b.slice(0, -1));
    const options = [...new Set([ODD[kind]?.get(form) ?? '', form, ...cut, ...single])].filter((b) => offsets.has(b)).map((base) => {
      const counts = common.get(`${base}/${kind}`) ?? [];
      const senses = offsets.get(base)!.map((offset, i) => ({ ...sense(kind, offset), count: counts[i] ?? 0 }))
        // "turkey" is the bird, not the country
        .filter(({ names }) => !/^[A-Z]/.test(names.find((n) => n.toLowerCase().replace(/\(.*/, '') === base) ?? base));
      return { base, senses, total: senses.reduce((sum, s) => sum + s.count, 0) };
    }).filter(({ senses }) => senses.length);
    const best = options.reduce<(typeof options)[number] | undefined>((a, b) => (!a || b.total > a.total ? b : a), undefined);
    if (!best) continue;
    // a second meaning only when people really use it
    const kept = best.senses.slice(0, 2).filter((s, i) => i === 0 || s.count >= Math.max(2, best.total * 0.12));
    // the word as written beats a longer route: "stranger" is a person before it is "more strange"
    found.push([best.base, NAMES[kind], best.total * (best.base === form ? 4 : 1), kept.map((s) => s.text)]);
  }
  return found.sort((a, b) => b[2] - a[2]);
}

/**
 * Every word in a text that has a meaning, in small letters. A capital in the middle of a sentence means a
 * name (James, Cursor), so those only count when they are in our own list. The page's script follows the same rule.
 */
export function wordsIn(text: string) {
  const plain = text.replace(/\]\([^)]*\)/g, '] ').replace(/<[^>]+>/g, ' ').replace(/https?:\/\/\S+/g, ' ');
  const names = new Set<string>();
  const words = new Set<string>();
  for (const hit of plain.matchAll(/[A-Za-zÀ-ÿ]+(?:[’'][a-z]+)?/g)) {
    const word = hit[0].replace(/[’']s$/, '');
    if (/[’']/.test(word)) continue;
    const inside = /[\p{L}\d,)’'] $/u.test(plain.slice(Math.max(0, hit.index - 2), hit.index));
    // "James Murray" at the start of a sentence is a name too
    const pair = /^ [A-Z][a-z]/.test(plain.slice(hit.index + hit[0].length));
    (/^[A-Z]/.test(word) && (inside || pair) ? names : words).add(word);
  }
  const out: Record<string, Entry[]> = {};
  for (const word of names) if (OWN.has(word.toLowerCase())) out[word] = lookUp(word);
  for (const word of words) {
    const entries = names.has(word) && !OWN.has(word.toLowerCase()) ? [] : lookUp(word);
    if (entries.length) out[word.toLowerCase()] = entries;
  }
  return out;
}
