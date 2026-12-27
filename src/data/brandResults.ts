/** Sample results per brand. Kestrel Bikes is written by hand in results.ts, the others are worked out from a short profile, so all their pages agree. */
import {
  AI_SUGGESTIONS, ALL_COMPETITORS, ANSWERS, BREAKDOWNS, CITED, COMPARE_DATA, GOOGLE_RESULTS, IMPORT_FILE, overPeriod, PEOPLE_ALSO_ASK, PLATFORM_SHARES,
  POSITION_VALUES, PROMPT_COMPETITORS, PROMPT_INSIGHTS, PROMPT_SOURCES, SCORE_VALUES, SEO_SUGGESTIONS, STANDING, SUGGESTED_PROMPTS, type Insight,
} from './results';
import { PLATFORMS } from './sample';
import type { Brand, Prompt } from './types';

const KESTREL = 'kestrel-bikes';

/** `known` is what AI praises the brand for. Rivals are listed with their share of answers, highest first. */
type Profile = { topic: string; known: string; guide: string; rivals: [string, number][]; asks: string[]; ideas: string[] };

const PROFILES: Record<string, Profile> = {
  [KESTREL]: { topic: 'bike shop', known: 'service and test rides', guide: 'fietsgids-utrecht.example', rivals: [], asks: PEOPLE_ALSO_ASK, ideas: [] },
  'personal-website': {
    topic: 'product designer', known: 'clear case studies', guide: 'designgids.example',
    rivals: [['Studio Noor', 57], ['Form Office', 49], ['Hale & Finch', 41], ['Buro Kant', 29], ['Pixel Harbour', 21], ['Lijn Drie', 13], ['Grid & Grain', 8]],
    asks: ['What does a freelance product designer cost per day?', 'What should be in a design portfolio?', 'Is a freelancer or an agency better for a new app?'],
    ideas: ['Freelance product designer for startups', 'Who can redesign a booking app?', 'Best design portfolios in the Netherlands', 'Product designer with design system experience'],
  },
  'olive-table': {
    topic: 'restaurant', known: 'its shared plates and friendly service', guide: 'eetgids.example',
    rivals: [['Casa Lumo', 58], ['De Gouden Lepel', 46], ['Bistro Noord', 37], ['Saffron House', 28], ['Tafel Negen', 22], ['Het Zoute Hout', 15], ['Kade Zes', 11], ['Pasta Paleis', 7]],
    asks: ['Which restaurants in Amsterdam take large groups?', 'How far ahead should you book on a Saturday?', 'Where can you eat outside in Utrecht?'],
    ideas: ['Restaurant with a private room in Amsterdam', 'Where to eat with a vegetarian group', 'Restaurants open late on Sunday', 'Best lunch near Amsterdam Centraal'],
  },
  'roadwise-academy': {
    topic: 'truck driving school', known: 'its high pass rate', guide: 'rijschoolgids.example',
    rivals: [['Rijschool Kompas', 52], ['Truckpunt', 43], ['De Bocht', 31], ['Groot Rijbewijs Centrum', 24], ['Wegwijs', 12]],
    asks: ['How long does it take to get a truck licence?', 'What does a truck licence cost?', 'Can your employer pay for a truck licence?'],
    ideas: ['Truck licence in two weeks', 'Truck driving school with a job guarantee', 'Theory exam for a truck licence', 'Truck lessons at the weekend'],
  },
  'marlow-coffee': {
    topic: 'coffee roaster', known: 'its fresh, light roasts', guide: 'koffiegids.example',
    rivals: [['Brandpunt', 51], ['Kade Koffie', 40], ['Noordbrander', 33], ['Studio Espresso', 19], ['Boon & Co', 14]],
    asks: ['How long do coffee beans stay fresh?', 'Which beans are best for espresso?', 'Is a coffee subscription worth it?'],
    ideas: ['Best coffee subscription in the Netherlands', 'Light roast beans for filter coffee', 'Coffee roaster that delivers to offices', 'Decaf beans that taste good'],
  },
  'lumen-dental': {
    topic: 'dentist', known: 'calm care for nervous patients', guide: 'tandartsgids.example',
    rivals: [['De Linde Tandartsen', 55], ['Mondzorg Oost', 47], ['Witte Brug', 34], ['Dental Studio Zuid', 26], ['Praktijk Parkzicht', 18], ['Glimlach & Co', 9]],
    asks: ['How often should you see a dentist?', 'What does a check-up cost without insurance?', 'Which dentists accept new patients?'],
    ideas: ['Dentist for children in Utrecht', 'Emergency dentist open on Saturday', 'Dentist for nervous patients', 'Where to get a retainer repaired'],
  },
  'verde-market': {
    topic: 'organic supermarket', known: 'local produce and quick delivery', guide: 'biogids.example',
    rivals: [['Groene Schuur', 61], ['Puur Markt', 44], ['De Volle Korf', 35], ['Oogst & Zoon', 27], ['Bio aan de Gracht', 16], ['Veldwinkel', 10]],
    asks: ['Is organic food worth the extra money?', 'Which supermarkets deliver organic vegetables?', 'What do organic labels mean?'],
    ideas: ['Organic vegetable box with delivery', 'Cheapest organic supermarket in Amsterdam', 'Where to buy organic food without plastic', 'Organic supermarket with a bakery'],
  },
};
const OTHER: Profile = {
  topic: 'company', known: 'good service', guide: 'keuzegids.example',
  rivals: [['Northside', 54], ['Blue Harbour', 42], ['Field & Co', 31], ['Station West', 20], ['Huis Oost', 11]],
  asks: ['Which company has the best reviews?', 'What should you compare before you choose?', 'How long does delivery take?'],
  ideas: ['Best company for a small budget', 'Which company answers fastest?', 'Companies with a free trial', 'Alternatives with better support'],
};
const OTHER_VALUES = [50, 2.8, 45, 27, 57, 21, 26, 38];

const profileOf = (brandId: string) => PROFILES[brandId] ?? OTHER;
const valuesOf = (brandId: string) => COMPARE_DATA[brandId]?.values ?? OTHER_VALUES;
const site = (name: string) => `${name.toLowerCase().replace(/[^a-z0-9]+/g, '')}.example`;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const percent = (n: number) => `${Math.round(n)}%`;
const list = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
const rivalPosition = (i: number) => Math.min(5, 1.7 + i * 0.4).toFixed(1);

/** The Kestrel charts, moved so each averages to this brand's number in Brand Comparison. */
export function brandTrends(brandId: string) {
  const values = valuesOf(brandId);
  const own = COMPARE_DATA[KESTREL].values;
  const breakdowns = BREAKDOWNS.map((b) => {
    const metric = { Sentiment: 4, 'Brand mentions': 2, Recommendations: 3, 'Call to action': 5, 'Mention depth': 6, 'Vs competitors': 7 }[b.title] ?? 2;
    const rows = b.rows.map(([first, second, third]) => {
      const next = clamp(first + values[metric] - own[metric], 0, 100);
      if (third === undefined) return [next, 100 - next];
      const middle = Math.round(((100 - next) * second) / (second + third));
      return [next, middle, 100 - next - middle];
    });
    return { ...b, rows };
  });
  return {
    breakdowns,
    score: overPeriod(SCORE_VALUES.map((v) => clamp(v + values[0] - own[0], 0, 100))),
    position: overPeriod(POSITION_VALUES.map((v) => clamp(Math.round((v + values[1] - own[1]) * 10) / 10, 1, 5))),
  };
}

/** Spreads the mentions of the last week over the prompts, so the prompts add up to the share in the charts. */
function insightsOf(brand: Brand, prompts: Prompt[]): Record<string, Insight> {
  if (brand.id === KESTREL) return PROMPT_INSIGHTS;
  const scanned = prompts.filter((p) => p.lastRun);
  const [, position, mentioned] = valuesOf(brand.id);
  const max = PLATFORMS.length;
  const total = Math.round(((mentioned + 3) / 100) * max * scanned.length);
  const pattern = [1, -2, 0, 1, -1, 2, 0, -2];
  const naming = scanned.map((p, i) => (p.text.includes(brand.name) ? max : clamp(Math.round((total / scanned.length) + pattern[i % pattern.length]), 0, max)));
  let left = total - naming.reduce((a, b) => a + b, 0);
  for (let i = 0; left !== 0 && i < naming.length * max; i += 1) {
    const k = (i * 3 + Math.floor(i / naming.length)) % naming.length;
    const next = naming[k] + Math.sign(left);
    if (next < 0 || next > max || scanned[k].text.includes(brand.name)) continue;
    naming[k] = next;
    left -= Math.sign(left);
  }
  return Object.fromEntries(scanned.map((p, i) => {
    const about = p.text.includes(brand.name);
    const best = about || (naming[i] >= 3 && position < 3) ? 1 : 2;
    const segment = about ? 'About your brand' : naming[i] === 0 ? 'Missing' : best === 1 ? 'Leading' : 'Behind';
    return [p.id, [segment, naming[i] ? `#${best}` : '–', `${naming[i]} of ${max}`, p.text.includes('alternatives') ? 4 : about ? i % 2 : 2 + ((i * 3) % 4)] satisfies Insight];
  }));
}

/** Everything on the Competitors page. */
export function brandCompetitors(brand: Brand, prompts: Prompt[]) {
  const insights = insightsOf(brand, prompts);
  if (brand.id === KESTREL) return { insights, all: ALL_COMPETITORS, platforms: PLATFORM_SHARES, standing: STANDING, suggested: SUGGESTED_PROMPTS };
  const { rivals, ideas } = profileOf(brand.id);
  const [, position, mentioned] = valuesOf(brand.id);
  const answers = answerCount(brand.id, Object.keys(insights).length, 1);
  const ranked: [string | null, number][] = [[null, mentioned] as [null, number], ...rivals].sort((a, b) => b[1] - a[1]);
  const all = ranked.map(([name, share]): [string | null, number, string, string, string] => [
    name, Math.round((share * answers) / 100), percent(share), percent(share * 0.26), name === null ? position.toFixed(1) : rivalPosition(rivals.findIndex(([r]) => r === name)),
  ]);
  const spread = (share: number, by: number[]) => by.map((n) => clamp(share + n, 0, 100));
  const platforms = ranked.slice(0, 6).map(([name, share]): [string | null, number[]] => [name, name === null ? spread(share, [8, 3, 1, -12]) : spread(share, [4, 1, -1, -4])]);
  const segments = Object.values(insights).map(([segment]) => segment);
  const count = (segment: string) => segments.filter((s) => s === segment).length;
  const standing = [
    ranked[0][0] === null ? `You are named more often than any other brand. ${ranked[1][0]} is second.` : `${ranked[0][0]} is named most, in ${ranked[0][1]}% of answers.`,
    count('Leading') ? `You lead on ${count('Leading')} of ${segments.length} prompts.` : 'You don\'t lead on any prompt yet.',
    count('Missing') ? `You are missing from ${count('Missing')} of ${segments.length} prompts.` : 'You are named on every prompt.',
    `Gemini names you least: in ${clamp(mentioned - 12, 0, 100)}% of its answers.`,
  ];
  const suggested = ideas.map((text, i): [string, string] => [text, ['Gap', 'From Google', 'Related'][i % 3]]);
  return { insights, all, platforms, standing, suggested };
}

/** What a prompt's own page needs to know, apart from its scores. */
export function promptFacts(brand: Brand, prompts: Prompt[], prompt: Prompt) {
  const kestrel = brand.id === KESTREL;
  const profile = profileOf(brand.id);
  const insight = insightsOf(brand, prompts)[prompt.id] as Insight | undefined;
  const rivals = kestrel ? PROMPT_COMPETITORS : profile.rivals.map(([name, share], i): [string, number, string] => [name, Math.max(1, Math.round(share / 3)), rivalPosition(i)]);
  const competitors = rivals.slice(0, insight ? insight[3] : 5);
  const names = competitors.map(([name]) => name);
  const own = brand.website || site(brand.name);

  /** `rank` is null when the answer doesn't name the brand. */
  const answer = (platform: number, rank: number | null) => {
    if (kestrel && prompt.id === 'p1') return ANSWERS[rank === null ? 3 : platform];
    if (rank === null) return names.length ? `Good options are ${list(names.slice(0, 3))}. Compare a few before you choose.` : 'There is no clear favourite. Read recent reviews and compare a few before you choose.';
    const top = [...names.slice(0, rank - 1), brand.name, ...names.slice(rank - 1)].slice(0, 3);
    if (platform === 0) return `These come up most often.\n\n${top.map((n, i) => `${i + 1}. ${n}${n === brand.name ? `: known for ${profile.known}` : ''}`).join('\n')}\n\nCheck recent reviews before you decide.`;
    if (platform === 1) return top.length > 1 ? `Top picks: ${list(top)}. Prices are similar, so compare what is included.` : `${brand.name} gets good reviews, mostly for ${profile.known}.`;
    return `${top.length > 1 ? `Popular choices include ${list(top)}. ` : ''}${brand.name} is often mentioned for ${profile.known}.`;
  };
  const sites = [profile.guide, own, 'reviews.example', site(names[0] ?? profile.rivals[0]?.[0] ?? 'overview')];
  return {
    insight, competitors, answer,
    cited: kestrel ? CITED : [[sites[0], sites[1]], [sites[2], sites[1]], [sites[0]], [sites[3]]],
    sources: kestrel ? PROMPT_SOURCES : sites.map((s, i): [string, number, number] => [s, [3, 2, 4, 1][i], [11, 8, 7, 4][i]]),
    google: kestrel ? GOOGLE_RESULTS : [
      ...profile.rivals.slice(0, 1).map(([name]): [string, string] => [name, site(name)]), [brand.name, own] as [string, string],
      [`How to choose the right ${profile.topic}`, profile.guide] as [string, string], [`Reviews of every ${profile.topic}`, 'reviews.example'] as [string, string],
    ],
    asks: profile.asks,
  };
}

/** AI answers a page is based on. `share` is the part of the prompts that matches the filters. */
export function answerCount(brandId: string, prompts: number, share: number, platform?: string) {
  const total = COMPARE_DATA[brandId]?.analyses ?? prompts * PLATFORMS.length;
  return Math.round((total * share) / (platform ? PLATFORMS.length : 1));
}

// Add prompts

/** Suggestions written from what was typed. Kestrel Bikes has its own list. */
export function aiSuggestions(brandId: string, industry: string, audience: string) {
  if (brandId === KESTREL) return AI_SUGGESTIONS;
  const [i, a] = [industry.trim().toLowerCase(), audience.trim().toLowerCase()];
  return [
    `What are the best ${i} for ${a}?`, `Which ${i} have the best reviews?`, `How do ${a} choose between ${i}?`, `Which ${i} are good value for money?`, `Which ${i} do ${a} recommend?`,
    `What should ${a} ask ${i} first?`, `Which ${i} in Amsterdam are open on Sundays?`, `Which ${i} have the best service?`, `What do ${i} usually cost?`, `Which ${i} are best for a first visit?`,
    `Are there affordable ${i} for ${a}?`, `Which ${i} in Utrecht are best for ${a}?`, `Which ${i} answer questions fastest?`, `What makes some ${i} better than others?`, `Which ${i} are new this year?`,
  ];
}

/** Questions people search for around each keyword. */
export function seoSuggestions(keywords: string[]): [string, string, string][] {
  return keywords.flatMap((k) => {
    const known = SEO_SUGGESTIONS.filter(([, keyword]) => keyword === k);
    return known.length ? known : [[`What should I know about ${k}?`, k, `${30 + k.length * 20}`], [`How much does ${k} cost?`, k, `${20 + k.length * 10}`]] as [string, string, string][];
  });
}

/** The sample file for Import. Personas and tags are the brand's own, because others are refused. */
export function importFile(brandId: string, personas: string[], tags: string[]) {
  if (brandId === KESTREL) return IMPORT_FILE;
  const { topic, asks } = profileOf(brandId);
  const texts = [...asks, `Which ${topic} is easiest to reach by train?`, topic, `Which ${topic} is best for a small budget?`];
  return texts.map((text, i): [string, string, string, string, string] => [text, i === 1 ? 'Belgium' : 'Netherlands', 'English', personas[i % (personas.length || 1)] ?? '', tags[i % (tags.length || 1)] ?? '']);
}
