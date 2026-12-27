import type { Brand, ExportJob, LibraryItem, Notification, Prompt, PromptStatus, Trigger } from './types';

/** The sample data plays out on this day. */
export const TODAY = 'Dec 13, 2026';

export const ACCOUNT = { name: 'Robin Vale', email: 'robin@example.com' };

export const COUNTRIES = ['Netherlands', 'Belgium', 'Germany'];
export const LANGUAGES = ['English', 'Dutch', 'German'];
export const PLATFORMS = ['OpenAI', 'Perplexity', 'Claude', 'Gemini'];

export const STATUS_LABEL: Record<PromptStatus, string> = {
  on: 'Active',
  off: 'Inactive',
  failed: 'Failed',
  nm: 'Not meaningful',
};

export const BRANDS: Brand[] = [
  { id: 'kestrel-bikes', name: 'Kestrel Bikes', website: 'kestrelbikes.example', aliases: ['Kestrel', 'Kestrel Cycles'] },
  { id: 'personal-website', name: 'Personal website', website: 'robinvale.example', aliases: [] },
  { id: 'olive-table', name: 'Olive Table', website: '', aliases: [], sharedBy: 'Sam Rivers' },
  { id: 'vale-studio', name: 'Vale Studio', website: '', aliases: [] },
  { id: 'roadwise-academy', name: 'Roadwise Academy', website: '', aliases: [], sharedBy: 'Sam Rivers' },
  { id: 'marlow-coffee', name: 'Marlow Coffee', website: 'marlowcoffee.example', aliases: ['Marlow'] },
  { id: 'lumen-dental', name: 'Lumen Dental', website: 'lumendental.example', aliases: ['Lumen'], sharedBy: 'a colleague' },
  { id: 'verde-market', name: 'Verde Market', website: 'verdemarket.example', aliases: ['Verde', 'Verde Markt', 'Verde Groceries'] },
];

export const STARRED = ['kestrel-bikes', 'personal-website', 'olive-table'];

type Row = [string, string, string, string, string, PromptStatus, string, string];

const KESTREL: Row[] = [
  ['Best e-bike shop in Utrecht', 'Netherlands', 'English', 'Commuter', 'E-bikes', 'on', 'Nov 12, 2026', 'Dec 10, 2026'],
  ['Waar koop ik een goede stadsfiets in Utrecht?', 'Netherlands', 'Dutch', 'Commuter', 'City bikes', 'on', 'Nov 12, 2026', 'Dec 10, 2026'],
  ['Most reliable cargo bike brands for families', 'Netherlands', 'English', 'Parent', 'Cargo bikes', 'on', 'Nov 14, 2026', 'Dec 10, 2026'],
  ['Kestrel Bikes reviews', 'Netherlands', 'English', '', 'Brand', 'on', 'Nov 14, 2026', 'Dec 10, 2026'],
  ['Beste racefiets onder 1500 euro', 'Netherlands', 'Dutch', 'Road cyclist', 'Road bikes', 'on', 'Nov 18, 2026', 'Dec 9, 2026'],
  ['Where to get a bike serviced quickly in Utrecht', 'Netherlands', 'English', 'Commuter', 'Service', 'off', 'Nov 18, 2026', 'Nov 30, 2026'],
  ['Bike shops with test rides near Amersfoort', 'Netherlands', 'English', 'Commuter', 'E-bikes', 'on', 'Nov 20, 2026', 'Dec 9, 2026'],
  ['Fietsenwinkel met reparatie op zaterdag', 'Netherlands', 'Dutch', '', 'Service', 'failed', 'Nov 22, 2026', 'Dec 9, 2026'],
  ['Cargo bike or e-bike for school runs?', 'Belgium', 'English', 'Parent', 'Cargo bikes', 'on', 'Nov 25, 2026', 'Dec 8, 2026'],
  ['Is Kestrel Bikes good value?', 'Netherlands', 'English', '', 'Brand', 'nm', 'Nov 28, 2026', 'Dec 8, 2026'],
  ['Best gravel bike for beginners', 'Germany', 'English', 'Road cyclist', 'Road bikes', 'on', 'Dec 1, 2026', 'Dec 8, 2026'],
  ['E-bike leasen via je werkgever', 'Netherlands', 'Dutch', 'Commuter', 'E-bikes', 'off', 'Dec 3, 2026', 'Dec 5, 2026'],
];

/** Questions for the other sample brands. {b} is the brand, {t} what it offers. */
const QUESTIONS = [
  'What is the best {t} in Amsterdam?', 'Which {t} has the best reviews?', 'How do I choose a good {t}?',
  '{b} reviews', 'What does a good {t} cost?', 'Which {t} do locals recommend?',
  'Is {b} good value for money?', 'What is the best {t} in Utrecht?', 'Which {t} is open on Sundays?',
  'What should I ask a {t} first?', 'Which {t} is best for families?', 'Is there an affordable {t} near me?',
  'What are good alternatives to {b}?', 'Which {t} has the best service?', 'Where can I find a {t} at short notice?',
  'What is the best {t} in Rotterdam?', 'Which {t} is best for a first visit?', 'What makes a {t} worth the price?',
  'Which {t} is best for groups?', 'How far ahead should I book a {t}?',
];

type Seed = { topic: string; count: number; active: number; lastRun: string | null; personas: string[]; tags: string[] };

const SEEDS: Record<string, Seed> = {
  'personal-website': { topic: 'product designer', count: 6, active: 5, lastRun: 'Dec 8, 2026', personas: [''], tags: [''] },
  'olive-table': { topic: 'restaurant', count: 20, active: 18, lastRun: 'Dec 11, 2026', personas: [''], tags: [''] },
  'roadwise-academy': { topic: 'truck driving school', count: 16, active: 16, lastRun: null, personas: [''], tags: [''] },
  'lumen-dental': { topic: 'dentist', count: 8, active: 8, lastRun: 'Dec 10, 2026', personas: ['New patient', 'New patient', 'Parent'], tags: ['Treatments', 'Treatments', 'Service', 'Brand'] },
  'verde-market': { topic: 'organic supermarket', count: 15, active: 12, lastRun: 'Dec 11, 2026', personas: ['Weekly shopper', 'Parent', 'Weekly shopper', 'Commuter'], tags: ['Organic', 'Store', 'Delivery', 'Brand'] },
};

const toPrompt = (r: Row, i: number): Prompt => ({
  id: `p${i + 1}`, text: r[0], country: r[1], language: r[2], persona: r[3], tag: r[4], status: r[5], created: r[6], lastRun: r[7],
});

const fromSeed = (brand: Brand, s: Seed): Prompt[] =>
  QUESTIONS.slice(0, s.count).map((q, i) => ({
    id: `p${i + 1}`,
    text: q.replace('{b}', brand.name).replace(/\ba \{t\}/, /^[aeiou]/.test(s.topic) ? 'an {t}' : 'a {t}').replace('{t}', s.topic),
    country: 'Netherlands',
    language: 'English',
    persona: s.personas[i % s.personas.length],
    tag: s.tags[i % s.tags.length],
    status: i < s.active ? 'on' : 'off',
    created: 'Nov 12, 2026',
    lastRun: s.lastRun,
  }));

export const PROMPTS: Record<string, Prompt[]> = Object.fromEntries(
  BRANDS.map((b) => [b.id, b.id === 'kestrel-bikes' ? KESTREL.map(toPrompt) : SEEDS[b.id] ? fromSeed(b, SEEDS[b.id]) : []]),
);

const persona = (id: string, name: string, description: string, brandIds: string[]): LibraryItem => ({ id, kind: 'persona', name, description, brandIds });
const tag = (id: string, name: string, brandIds: string[]): LibraryItem => ({ id, kind: 'tag', name, description: '', brandIds });

export const LIBRARY: LibraryItem[] = [
  persona('p1', 'Commuter', 'Rides to work daily and values reliability', ['kestrel-bikes', 'verde-market']),
  persona('p2', 'Parent', 'Plans around the kids: school runs, check-ups, groceries', ['kestrel-bikes', 'lumen-dental', 'verde-market']),
  persona('p3', 'Road cyclist', 'Sporty, compares specs and price', ['kestrel-bikes']),
  persona('p4', 'Home barista', 'Brews espresso at home, buys beans online', ['marlow-coffee']),
  persona('p5', 'New patient', 'Looking for a dentist close to home', ['lumen-dental']),
  persona('p6', 'Weekly shopper', 'Does one big organic shop a week', ['verde-market']),
  persona('p7', 'Student', 'Tight budget, compares prices online', []),
  tag('t1', 'E-bikes', ['kestrel-bikes']),
  tag('t2', 'Service', ['kestrel-bikes', 'lumen-dental']),
  tag('t3', 'Cargo bikes', ['kestrel-bikes']),
  tag('t4', 'Brand', ['kestrel-bikes', 'lumen-dental', 'verde-market']),
  tag('t5', 'Road bikes', ['kestrel-bikes']),
  tag('t6', 'City bikes', ['kestrel-bikes']),
  tag('t7', 'Beans', ['marlow-coffee']),
  tag('t8', 'Treatments', ['lumen-dental']),
  tag('t9', 'Organic', ['verde-market']),
  tag('t10', 'Delivery', ['verde-market', 'marlow-coffee']),
  tag('t11', 'Store', ['verde-market']),
  tag('t12', 'Local', []),
];

export const TRIGGERS: Record<string, Record<string, Trigger>> = {
  'kestrel-bikes': {
    p1: { frequency: 'Weekly', next: 'Dec 17, 2026', created: 'Dec 10, 2026' },
    p4: { frequency: 'Monthly', next: 'Jan 10, 2027', created: 'Dec 10, 2026' },
  },
};

export const EXPORTS: ExportJob[] = [
  { id: 'e1', brandId: 'verde-market', date: 'Dec 12, 2026', type: 'Prompts', rows: 15, status: 'Done' },
  { id: 'e2', brandId: 'kestrel-bikes', date: 'Dec 11, 2026', type: 'Prompts', rows: 12, status: 'Done' },
  { id: 'e3', brandId: 'verde-market', date: 'Dec 4, 2026', type: 'Prompt results', rows: 0, status: 'Failed' },
  { id: 'e4', brandId: 'lumen-dental', date: 'Dec 3, 2026', type: 'Prompts', rows: 8, status: 'Done' },
  { id: 'e5', brandId: 'kestrel-bikes', date: 'Dec 2, 2026', type: 'Prompt results', rows: 28, status: 'Done' },
  { id: 'e6', brandId: 'kestrel-bikes', date: 'Nov 20, 2026', type: 'Prompts', rows: 9, status: 'Done' },
];

export const NOTIFICATIONS: Notification[] = [
  { id: 'n1', ok: true, unread: true, title: '4 prompt updates', detail: '4 succeeded · 6 days ago' },
  { id: 'n2', ok: false, unread: true, title: '2 prompt updates', detail: '2 failed · 6 days ago' },
  { id: 'n3', ok: false, unread: false, title: 'Prompt "robin" cannot be created', detail: 'Make sure it is meaningful to search for · Aug 11, 2026' },
];
