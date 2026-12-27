import type { ReactNode } from 'react';

export type Example = {
  title: string;
  note?: string;
  render: () => ReactNode;
  code?: string;
  /** One panel in the page's own mode. For things that open on top of the page, which always follow it. */
  live?: boolean;
  /** Light above dark, instead of side by side. */
  wide?: boolean;
};

/** One page of the design system. `source` is the file to edit. */
export type Entry = { id: string; title: string; about: string; keywords?: string; source?: string; examples: Example[] };
