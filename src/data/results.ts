/** Sample scan results. Deterministic, so a prompt shows the same numbers on every visit. */
import { PLATFORMS } from './sample';
import type { Prompt } from './types';

const SCANS = ['Dec 10, 2026', 'Dec 3, 2026', 'Nov 26, 2026', 'Nov 19, 2026', 'Nov 15, 2026', 'Nov 12, 2026'];
/** Scans of one prompt, newest first: its last run, then the weekly scans since it was created. */
export function scansOf({ created, lastRun }: Pick<Prompt, 'created' | 'lastRun'>) {
  if (!lastRun) return [];
  const DAY = 24 * 60 * 60 * 1000;
  return [lastRun, ...SCANS.filter((d) => Date.parse(d) >= Date.parse(created) && Date.parse(lastRun) - Date.parse(d) >= 3 * DAY)];
}
export const shortDate = (d: string) => d.replace(', 2026', '');

const BASE = [74, 68, 71, 62];
const NOT_NAMED = 18;
const avg = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / (xs.length || 1));

const SENTIMENT = ['Positive', 'Positive', 'Neutral', 'Neutral'];
const DEPTH = ['In-depth', 'Brief', 'Brief', 'Passing'];
const FAVORABILITY = ['Better', 'Equal', 'Equal', 'Equal'];
const CTA = ['Yes', 'No', 'No', 'No'];
const COVERAGE = ['80%', '60%', '60%', '20%'];

type Facts = { insight?: Insight; competitors: [string, number, string][]; answer: (platform: number, rank: number | null) => string; cited: string[][] };

/** All numbers of one prompt. `scan` is an index in `scans`, or null for all scans together. */
export function promptResults(promptIndex: number, scans: string[], scan: number | null, { insight, competitors, answer, cited }: Facts) {
  // Counted from the oldest scan, so a new scan never changes the older ones.
  const age = (s: number) => s + SCANS.length - scans.length;
  const seed = promptIndex * 5;
  // The same facts as the Competitors page, so both always agree.
  const naming = insight ? Number(insight[2][0]) : 3;
  const best = Number(insight?.[1].slice(1)) || 1;
  const score = (s: number, p: number) => Math.max(0, Math.min(100, (p < naming ? BASE[p] : NOT_NAMED) - age(s) * 3 + ((seed + (age(s) + 9) * 7 + p * 3) % 9) - 4));
  const mentioned = (s: number, p: number) => score(s, p) >= 35;
  const rank = (s: number, p: number) => (mentioned(s, p) ? String(Math.min(best + ((p + age(s) + 6) % 2), competitors.length + 1)) : '–');
  const scanScore = (s: number) => avg(PLATFORMS.map((_, p) => score(s, p)));
  const mentions = (s: number) => PLATFORMS.filter((_, p) => mentioned(s, p)).length;

  const latest = scan ?? 0;
  const platforms = PLATFORMS.map((name, p) => {
    const named = scan === null ? scans.filter((_, s) => mentioned(s, p)).length / scans.length >= 0.5 : mentioned(scan, p);
    return {
      name,
      score: scan === null ? avg(scans.map((_, s) => score(s, p))) : score(scan, p),
      rank: named ? rank(latest, p) : '–',
      mentioned: named ? 'Yes' : 'No',
      recommended: named && p < 2 ? 'Yes' : 'No',
      sentiment: named ? SENTIMENT[p] : '–',
      depth: named ? DEPTH[p] : '–',
      favorability: named ? FAVORABILITY[p] : '–',
      cta: named ? CTA[p] : 'No',
      coverage: COVERAGE[p],
      answer: answer(p, named ? Number(rank(latest, p)) || 1 : null),
      cited: cited[p],
    };
  });

  /** Oldest scan first. Position is empty for a scan that never named the brand. */
  const trend = (platform: number | null) => scans.map((date, s) => {
    const ranks = PLATFORMS.map((_, p) => p).filter((p) => (platform === null || p === platform) && mentioned(s, p)).map((p) => Number(rank(s, p)));
    return {
      date: shortDate(date),
      score: platform === null ? scanScore(s) : score(s, platform),
      position: ranks.length ? ranks.reduce((a, b) => a + b, 0) / ranks.length : null,
    };
  }).reverse();

  /** Shares over all scans, of one platform or of all. Sentiment, depth and comparison only count answers that name the brand. */
  const breakdown = (platform: number | null): [string, number, string][] => {
    const all = scans.flatMap((_, s) => PLATFORMS.map((_name, p) => ({ p, named: mentioned(s, p) }))).filter(({ p }) => platform === null || p === platform);
    const named = all.filter((a) => a.named);
    const share = (of: typeof all, yes: (p: number) => boolean) => (of.length ? Math.round((of.filter((a) => a.named && yes(a.p)).length / of.length) * 100) : 0);
    const about = (yes: (p: number) => boolean, text: (n: number) => string): [number, string] => (named.length ? [share(named, yes), text(share(named, yes))] : [0, 'Not mentioned yet']);
    const [mentions_, recommended, cta] = [share(all, () => true), share(all, (p) => p < 2), share(all, (p) => CTA[p] === 'Yes')];
    return [
      ['Sentiment', ...about((p) => SENTIMENT[p] === 'Positive', (n) => `${n}% positive`)], ['Brand mentions', mentions_, `Mentioned in ${mentions_}% of answers`],
      ['Recommendations', recommended, `Recommended in ${recommended}%`], ['Call to action', cta, `Call to action in ${cta}%`],
      ['Mention depth', ...about((p) => DEPTH[p] === 'In-depth', (n) => `${n}% in-depth`)], ['Vs competitors', ...about((p) => FAVORABILITY[p] === 'Better', (n) => `Rated better in ${n}%`)],
    ];
  };

  const delta = scanScore(latest) - scanScore(Math.min(latest + 1, scans.length - 1));
  return {
    platforms,
    trend,
    breakdown,
    responses: scan === null ? scans.length * PLATFORMS.length : PLATFORMS.length,
    score: scan === null ? avg(scans.map((_, s) => scanScore(s))) : scanScore(scan),
    delta: latest >= scans.length - 1 ? 'first scan' : delta === 0 ? 'same as previous scan' : `${delta > 0 ? '+' : ''}${delta} since previous scan`,
    competitors,
    scans: scans.map((date, s) => ({
      date,
      score: scanScore(s),
      mentions: `${mentions(s)} of ${PLATFORMS.length}`,
      cells: PLATFORMS.map((_, p) => (mentioned(s, p) ? `${score(s, p)} · #${rank(s, p)}` : 'Not mentioned')),
    })),
  };
}

export const ANSWERS = [
  'For an e-bike in Utrecht, three shops come up most often.\n\n1. VeloStad Utrecht: large range, test rides on the spot.\n2. Kestrel Bikes: known for service and leasing via your employer; staff help you pick a commuter e-bike.\n3. Cargo & Co: best if you need a cargo bike.\n\nIf service matters most, Kestrel Bikes gets the most positive reviews.',
  'Top picks for e-bike shops in Utrecht: VeloStad Utrecht (largest choice), De Spaak Fietsen (repairs on Saturday) and Kestrel Bikes (test rides, lease options). Prices are similar; compare service plans before you buy.',
  'Popular choices include VeloStad Utrecht and Kestrel Bikes. Both offer test rides. Kestrel Bikes is often mentioned for after-sales service. Check opening hours before you visit.',
  'Good options in Utrecht are VeloStad Utrecht, De Spaak Fietsen and Fietshuis Centrum. Visit a few shops and take test rides before choosing.',
];
export const CITED = [
  ['fietsgids-utrecht.example', 'kestrelbikes.example'],
  ['ebikereviews.example', 'kestrelbikes.example', 'cityriders.example'],
  ['fietsgids-utrecht.example'],
  ['velostad.example'],
];

export const PROMPT_COMPETITORS: [string, number, string][] = [
  ['VeloStad Utrecht', 21, '1.4'], ['De Spaak Fietsen', 14, '2.2'], ['Cargo & Co', 9, '2.8'], ['Fietshuis Centrum', 6, '3.1'], ['Stadsfiets Utrecht', 4, '3.5'],
];
export const PROMPT_SOURCES: [string, number, number][] = [
  ['fietsgids-utrecht.example', 3, 11], ['kestrelbikes.example', 2, 8], ['ebikereviews.example', 4, 7], ['cityriders.example', 1, 4],
];
export const GOOGLE_RESULTS: [string, string][] = [
  ['VeloStad Utrecht – E-bikes en advies', 'velostad.example'], ['Kestrel Bikes – E-bikes in Utrecht', 'kestrelbikes.example'],
  ['De 10 beste fietsenwinkels in Utrecht', 'fietsgids-utrecht.example'], ['E-bike kopen: waar let je op?', 'ebikereviews.example'],
];
export const PEOPLE_ALSO_ASK = [
  'Which e-bike brand is the most reliable?', 'Can I lease an e-bike through my employer?', 'How much does an e-bike service cost in Utrecht?',
];

// Competitors page
export const SEGMENTS = ['Missing', 'Behind', 'Leading', 'No competitors', 'About your brand'] as const;
export type Segment = (typeof SEGMENTS)[number];

/** Segment, best position, platforms naming you, competitors named. Keyed by prompt id. */
export type Insight = [Segment, string, string, number];
export const PROMPT_INSIGHTS: Record<string, Insight> = {
  p1: ['Behind', '#2', '3 of 4', 5], p2: ['Leading', '#1', '3 of 4', 3], p3: ['Missing', '–', '0 of 4', 5],
  p4: ['About your brand', '#1', '3 of 4', 0], p5: ['Behind', '#2', '1 of 4', 4], p7: ['Leading', '#1', '2 of 4', 2],
  p9: ['Missing', '–', '0 of 4', 5], p10: ['About your brand', '#1', '3 of 4', 1], p11: ['No competitors', '–', '0 of 4', 0],
  p12: ['Missing', '–', '0 of 4', 3],
};
/** null marks the open brand. */
export const ALL_COMPETITORS: [string | null, number, string, string, string][] = [
  ['VeloStad Utrecht', 110, '46%', '18%', '1.4'], ['De Spaak Fietsen', 91, '38%', '11%', '2.2'], [null, 82, '34%', '9%', '2.4'],
  ['Cargo & Co', 53, '22%', '6%', '2.8'], ['Fietshuis Centrum', 36, '15%', '3%', '3.1'], ['Stadsfiets Utrecht', 26, '11%', '2%', '3.5'],
  ['Rijwiel Oost', 21, '9%', '2%', '3.6'], ['E-Bike Planet', 19, '8%', '1%', '3.9'], ['Bakfiets Huis', 16, '7%', '1%', '3.2'],
  ['Fiets & Zo', 12, '5%', '1%', '4.1'], ['Utrecht Bikes', 10, '4%', '0%', '4.4'], ['CityCycle NL', 8, '3%', '0%', '4.6'],
  ['Velo Lab', 6, '3%', '0%', '4.8'], ['Trapper Fietsen', 5, '2%', '0%', '5.0'],
];
export const PLATFORM_SHARES: [string | null, number[]][] = [
  [null, [44, 40, 42, 10]], ['VeloStad Utrecht', [52, 48, 44, 40]], ['De Spaak Fietsen', [41, 39, 37, 35]],
  ['Cargo & Co', [24, 26, 20, 18]], ['Fietshuis Centrum', [18, 14, 16, 12]], ['Stadsfiets Utrecht', [12, 10, 13, 9]],
];
export const STANDING = [
  'VeloStad Utrecht is named more often than you on 6 of 10 prompts.', 'You lead on city bike and test ride prompts.',
  'Gemini rarely names you: 1 in 10 answers.', 'Cargo bike prompts name Cargo & Co, but not you.',
];
export const SUGGESTED_PROMPTS: [string, string][] = [
  ['Best e-bike for a 20 km commute', 'Gap'], ['E-bike shop open on Sunday in Utrecht', 'From Google'], ['Cargo bike rental Utrecht', 'Related'],
  ['Where to buy a used e-bike with warranty', 'Gap'], ['Is an e-bike worth it for a short commute?', 'From Google'], ['Bike lease for employees Netherlands', 'Related'],
];

// Analysis page
export const PERIODS = ['Nov 12', 'Nov 19', 'Nov 26', 'Dec 3', 'Dec 10'];
export const PERIOD_RANGES = ['Nov 12–18', 'Nov 19–25', 'Nov 26–Dec 2', 'Dec 3–9', 'Dec 10–13'];

/** Spreads sample values evenly over Nov 12 – Dec 13. */
export const overPeriod = (values: number[]) => values.map((value, i) => ({
  date: new Date(2026, 10, 12 + Math.round((i * 31) / (values.length - 1))).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  value,
}));
export const SCORE_VALUES = [44, 46, 45, 48, 47, 50, 49, 52, 51, 53, 55, 54, 56, 57, 56, 58];
export const POSITION_VALUES = [2.9, 2.8, 2.8, 2.6, 2.7, 2.5, 2.5, 2.4, 2.4, 2.3, 2.2, 2.3, 2.1, 2.2, 2.0, 2.0];

/** Scales for the line charts. Positions run backwards, so better is higher. */
export const PERCENT_TICKS = [0, 25, 50, 75, 100];
export const POSITION_TICKS = [5, 4, 3, 2, 1];
export const BREAKDOWNS: { title: string; kind?: 'sentiment'; labels: string[]; rows: number[][] }[] = [
  { title: 'Sentiment', kind: 'sentiment', labels: ['Positive', 'Neutral', 'Negative'], rows: [[52, 38, 10], [55, 36, 9], [58, 34, 8], [61, 31, 8], [64, 29, 7]] },
  { title: 'Brand mentions', labels: ['Mentioned', 'Not mentioned'], rows: [[31, 69], [32, 68], [34, 66], [36, 64], [37, 63]] },
  { title: 'Recommendations', labels: ['Recommended', 'Not recommended'], rows: [[17, 83], [19, 81], [21, 79], [23, 77], [25, 75]] },
  { title: 'Call to action', labels: ['With call to action', 'Without'], rows: [[18, 82], [20, 80], [22, 78], [25, 75], [27, 73]] },
  { title: 'Mention depth', labels: ['In-depth', 'Brief', 'Passing'], rows: [[22, 48, 30], [25, 46, 29], [28, 45, 27], [31, 44, 25], [33, 43, 24]] },
  { title: 'Vs competitors', kind: 'sentiment', labels: ['Better', 'Equal', 'Worse'], rows: [[34, 41, 25], [37, 40, 23], [40, 38, 22], [43, 37, 20], [46, 35, 19]] },
];

// Brand comparison
export const COMPARE_METRICS: { label: string; unit: string; lowerIsBetter?: boolean }[] = [
  { label: 'Average score', unit: '' }, { label: 'Average position', unit: '', lowerIsBetter: true }, { label: 'Mentioned', unit: '%' },
  { label: 'Recommended', unit: '%' }, { label: 'Positive sentiment', unit: '%' }, { label: 'Call to action', unit: '%' },
  { label: 'In-depth mentions', unit: '%' }, { label: 'Rated better than competitors', unit: '%' },
];
/** Averages over the whole period. Kestrel Bikes matches its Analysis and Competitors pages. */
export const COMPARE_DATA: Record<string, { analyses: number; values: number[] }> = {
  'personal-website': { analyses: 120, values: [41, 3.6, 38, 22, 54, 12, 18, 29] },
  'olive-table': { analyses: 400, values: [63, 2.1, 71, 48, 66, 31, 37, 52] },
  'kestrel-bikes': { analyses: 240, values: [51, 2.4, 34, 21, 58, 22, 28, 40] },
  'lumen-dental': { analyses: 160, values: [49, 2.9, 52, 30, 58, 19, 24, 38] },
  'verde-market': { analyses: 300, values: [52, 2.7, 57, 35, 61, 22, 28, 41] },
};

// Add prompts
export const AI_SUGGESTIONS = [
  'Which bike shop in Utrecht has the best after-sales service?', 'What is the best e-bike for a 15 km daily commute?', 'Where can commuters in Utrecht get a bike repaired the same day?',
  'Which affordable e-bikes are good for daily commuting in the Netherlands?', 'Which bike shops in Utrecht offer e-bike leasing?', 'What should I look for when buying a commuter e-bike?',
  'Which bike shops near Utrecht Centraal sell folding bikes?', 'Is it worth buying a second-hand e-bike in Utrecht?', 'Which Utrecht bike shops let you test ride before buying?',
  'How long does an e-bike battery last for daily commuting?', 'Where can I get my e-bike serviced quickly in Utrecht?', 'Which e-bike brands are most reliable for Dutch weather?',
  'What is a fair price for a commuter e-bike in the Netherlands?', 'Which bike shops in Utrecht are open on Sundays?', 'Can I trade in my old bike for an e-bike in Utrecht?',
];
/** Prompt, keyword it came from, searches a month. */
export const SEO_SUGGESTIONS: [string, string, string][] = [
  ['Where can I test ride an e-bike in Utrecht?', 'e-bike utrecht', '1.3k'], ['Which bike shop in Utrecht is best for e-bike repairs?', 'e-bike utrecht', '720'],
  ['Is a bakfiets worth it with two young kids?', 'bakfiets', '880'], ['How much does a new bakfiets cost in the Netherlands?', 'bakfiets', '2.9k'],
  ['Can I lease an e-bike through my employer in the Netherlands?', 'fiets leasen', '1.9k'],
];
/** Prompt, country, language, persona, tag. */
export const IMPORT_FILE: [string, string, string, string, string][] = [
  ['Where can I test ride an e-bike in Utrecht?', 'Netherlands', 'English', 'Commuter', 'E-bikes'],
  ['Welke fietsenwinkel in Utrecht heeft de beste service?', 'Netherlands', 'Dutch', 'Commuter', 'Service'],
  ['What is the best cargo bike for a family with two kids?', 'Netherlands', 'English', 'Parent', 'Cargo bikes'],
  ['Wo kann ich in Utrecht ein E-Bike leasen?', 'Germany', 'German', 'Commuter', 'E-bikes'],
  ['bakfiets kopen', 'Netherlands', 'Dutch', '', 'Cargo bikes'],
  ['Which bike shops in Utrecht repair e-bikes on Saturday?', 'Netherlands', 'English', '', 'Service'],
  ['Is Kestrel Bikes good value for money?', 'Belgium', 'English', 'Road cyclist', 'Brand'],
  ['What is the best road bike under 1,500 euros in the Netherlands?', 'Netherlands', 'English', 'Road cyclist', 'Road bikes'],
];

/** Sample trend of one comparison metric. It averages to the number shown for the brand. */
export function compareTrend(brandId: string, metric: number) {
  const base = COMPARE_DATA[brandId].values[metric];
  const position = COMPARE_METRICS[metric].lowerIsBetter;
  const seed = brandId.charCodeAt(0) + brandId.charCodeAt(1) * 3 + metric * 7;
  const raw = Array.from({ length: 12 }, (_, k) => k * (position ? -0.04 : 0.6) + Math.sin(seed + k * 1.3) * (position ? 0.2 : 3));
  const mean = raw.reduce((a, b) => a + b, 0) / raw.length;
  return overPeriod(raw.map((v) => Math.round((base + v - mean) * (position ? 10 : 1)) / (position ? 10 : 1)));
}
