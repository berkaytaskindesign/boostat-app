import { PLATFORMS } from '../../data/sample';

export const YOU = 'Kestrel Bikes';

/** Made-up answers, one per platform in the order of PLATFORMS. A brand sits between asterisks, so its place in the answer is read from the text. */
export type Example = { question: string; answers: { text: string; tone: 'Positive' | 'Neutral' }[] };

export const EXAMPLES: Example[] = [
  {
    question: 'Best e-bike shop in Utrecht?',
    answers: [
      { tone: 'Positive', text: 'For a wide choice, start with *VeloStad Utrecht*. *Kestrel Bikes* is a good second stop: staff take time to fit the bike, and you can book a test ride.' },
      { tone: 'Neutral', text: 'Reviews point to *VeloStad Utrecht* and *De Spaak Fietsen* first. *Kestrel Bikes* scores well on service, but has a smaller range.' },
      { tone: 'Positive', text: 'If you want good advice, *Kestrel Bikes* is a strong choice. For the widest range, also look at *VeloStad Utrecht*.' },
      { tone: 'Neutral', text: 'Popular choices are *VeloStad Utrecht*, *De Spaak Fietsen* and *Fietshuis Centrum*. Check the opening hours before you go.' },
    ],
  },
  {
    question: 'Where can I buy a cargo bike for two kids?',
    answers: [
      { tone: 'Neutral', text: '*Cargo & Co* specialises in family bikes and lets you try them with your kids. *VeloStad Utrecht* also has a few models.' },
      { tone: 'Neutral', text: 'Parents mostly recommend *Cargo & Co*. For a second opinion, visit *De Spaak Fietsen*.' },
      { tone: 'Neutral', text: 'I would start with *Cargo & Co*, because cargo bikes are all they do.' },
      { tone: 'Neutral', text: '*Cargo & Co* and *Fietshuis Centrum* both sell cargo bikes with room for two children.' },
    ],
  },
  {
    question: 'Where can I test ride a city bike?',
    answers: [
      { tone: 'Positive', text: '*Kestrel Bikes* lets you book a test ride online and take your time. *VeloStad Utrecht* offers short rides without booking.' },
      { tone: 'Positive', text: '*Kestrel Bikes* is named most often for test rides, followed by *De Spaak Fietsen*.' },
      { tone: 'Positive', text: 'Try *Kestrel Bikes* first: their test rides are free and last an hour.' },
      { tone: 'Neutral', text: '*VeloStad Utrecht* offers test rides every day. *Kestrel Bikes* does too, by appointment.' },
    ],
  },
];

/** The answer cut into text and brand names, in order. */
export const partsOf = (text: string) => text.split('*').map((value, i) => ({ value, brand: i % 2 === 1 })).filter((p) => p.value);
const place = (text: string) => partsOf(text).filter((p) => p.brand).findIndex((p) => p.value === YOU) + 1;

/** Where the sample brand is named per platform: 1 is first, 0 is not named. */
export const placesOf = (example: Example) => PLATFORMS.map((_, i) => place(example.answers[i].text));
export const placeName = (n: number) => ['Not named', 'Named first', 'Named second', 'Named third'][n];
