export type Brand = {
  id: string;
  name: string;
  website: string;
  aliases: string[];
  /** Set when the brand belongs to someone else. Shared brands are read-only and have no Triggers page. */
  sharedBy?: string;
};

export type PromptStatus = 'on' | 'off' | 'failed' | 'nm';

export type Prompt = {
  id: string;
  text: string;
  country: string;
  language: string;
  persona: string;
  tag: string;
  status: PromptStatus;
  created: string;
  /** null until the first scan has finished. */
  lastRun: string | null;
  scanning?: boolean;
};

export type LibraryKind = 'persona' | 'tag';

export type LibraryItem = {
  id: string;
  kind: LibraryKind;
  name: string;
  description: string;
  brandIds: string[];
};

export type Frequency = 'Daily' | 'Weekly' | 'Monthly';
export type Trigger = { frequency: Frequency; next: string; created: string };

export type ExportJob = {
  id: string;
  brandId: string;
  date: string;
  type: string;
  rows: number;
  status: 'Done' | 'Failed';
};

export type Notification = { id: string; ok: boolean; unread: boolean; title: string; detail: string };
