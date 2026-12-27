import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useToast } from '@ds';
import * as sample from '../data/sample';
import type { Brand, ExportJob, Frequency, LibraryItem, Prompt } from '../data/types';

/** Reads like a question or a full request. Bare keywords are marked "Not meaningful" and are not scanned. */
export const isMeaningful = (text: string) => text.trim().split(/\s+/).filter(Boolean).length >= 4 || /\?$/.test(text.trim());

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase();
};

export const brandSubtitle = (b: Brand) => (b.sharedBy ? `Shared by ${b.sharedBy}` : b.website || 'No website');

export type PromptDraft = Pick<Prompt, 'text' | 'country' | 'language' | 'persona' | 'tag'>;

const NEXT_RUN: Record<Frequency, string> = { Daily: 'Dec 14, 2026', Weekly: 'Dec 20, 2026', Monthly: 'Jan 13, 2027' };

let nextId = 0;
const newId = (prefix: string) => `${prefix}-${++nextId}`;

/** In-memory app state on top of the sample data. This is the seam to replace with an API. */
function useAppState() {
  const toast = useToast({ duration: 4000, isClosable: true, status: 'success' });
  const [brands, setBrands] = useState(sample.BRANDS);
  const [starred, setStarred] = useState(sample.STARRED);
  const [prompts, setPrompts] = useState(sample.PROMPTS);
  const [library, setLibrary] = useState(sample.LIBRARY);
  const [triggers, setTriggers] = useState(sample.TRIGGERS);
  const [exports, setExports] = useState(sample.EXPORTS);
  const [notifications, setNotifications] = useState(sample.NOTIFICATIONS);
  const [credits, setCredits] = useState(6);

  const unread = notifications.filter((n) => n.unread).length;

  const notify = (title: string, status: 'success' | 'error' = 'success') => toast({ title, status });

  const editPrompts = (brandId: string, change: (list: Prompt[]) => Prompt[]) =>
    setPrompts((all) => ({ ...all, [brandId]: change(all[brandId] ?? []) }));

  /** Marks prompts as scanning, then gives them a result date a moment later. */
  const runScan = (brandId: string, ids: string[]) => {
    editPrompts(brandId, (list) => list.map((p) => (ids.includes(p.id) ? { ...p, scanning: true } : p)));
    window.setTimeout(
      () => editPrompts(brandId, (list) => list.map((p) => (ids.includes(p.id) ? { ...p, scanning: false, lastRun: sample.TODAY } : p))),
      2500,
    );
  };

  /** Most recently opened brand first. */
  const touchBrand = useCallback((id: string) => {
    setBrands((list) => {
      const brand = list.find((b) => b.id === id);
      return !brand || list[0] === brand ? list : [brand, ...list.filter((b) => b !== brand)];
    });
  }, []);

  return {
    brands, starred, prompts, library, triggers, exports, notifications, unread, credits, notify, touchBrand,

    toggleStar: (id: string) => setStarred((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])),

    saveBrand: (draft: Pick<Brand, 'name' | 'website' | 'aliases'>, id?: string) => {
      if (id) {
        setBrands((list) => list.map((b) => (b.id === id ? { ...b, ...draft } : b)));
        return id;
      }
      const created = newId('brand');
      setBrands((list) => [{ id: created, ...draft }, ...list]);
      setPrompts((all) => ({ ...all, [created]: [] }));
      return created;
    },

    updatePrompts: (brandId: string, ids: string[], patch: Partial<Prompt>) =>
      editPrompts(brandId, (list) => list.map((p) => (ids.includes(p.id) ? { ...p, ...patch } : p))),

    deletePrompts: (brandId: string, ids: string[]) => {
      editPrompts(brandId, (list) => list.filter((p) => !ids.includes(p.id)));
      setTriggers((all) => ({ ...all, [brandId]: Object.fromEntries(Object.entries(all[brandId] ?? {}).filter(([id]) => !ids.includes(id))) }));
    },

    addPrompts: (brandId: string, drafts: PromptDraft[]) => {
      const added: Prompt[] = drafts.map((d) => ({ ...d, id: newId('prompt'), status: isMeaningful(d.text) ? 'on' : 'nm', created: sample.TODAY, lastRun: null }));
      editPrompts(brandId, (list) => [...added, ...list]);
      runScan(brandId, added.filter((p) => p.status === 'on').slice(0, credits).map((p) => p.id));
      setCredits(Math.max(0, credits - added.length));
    },

    scanPrompts: (brandId: string, ids: string[]) => {
      if (ids.length > credits) {
        notify(`This needs ${plural(ids.length, 'credit')} and you have ${credits}.`, 'error');
        return false;
      }
      setCredits(credits - ids.length);
      runScan(brandId, ids);
      notify(`Scan started for ${plural(ids.length, 'prompt')} · ${plural(ids.length, 'credit')} used`);
      return true;
    },

    createTriggers: (brandId: string, ids: string[], frequency: Frequency) =>
      setTriggers((all) => ({
        ...all,
        [brandId]: { ...all[brandId], ...Object.fromEntries(ids.map((id) => [id, { frequency, next: NEXT_RUN[frequency], created: sample.TODAY }])) },
      })),

    startExport: (brandId: string, type: string, rows: number) => {
      setExports((list) => [{ id: newId('export'), brandId, date: sample.TODAY, type, rows, status: 'Done' }, ...list]);
      notify('Export ready in Library, under Exports');
    },
    retryExport: (job: ExportJob) => {
      setExports((list) => list.map((e) => (e.id === job.id ? { ...e, status: 'Done', rows: prompts[e.brandId]?.length ?? 0 } : e)));
      notify('Export started again');
    },

    saveLibraryItem: (draft: Omit<LibraryItem, 'id'>, id?: string) => {
      const old = library.find((x) => x.id === id);
      if (!old) {
        setLibrary((list) => [...list, { ...draft, id: newId('lib') }]);
        return;
      }
      setLibrary((list) => list.map((x) => (x.id === id ? { ...draft, id: x.id } : x)));
      // Prompts follow a rename, and lose the value where the brand no longer uses it.
      setPrompts((all) => mapField(all, old, (brandId) => (draft.brandIds.includes(brandId) ? draft.name : '')));
    },
    deleteLibraryItems: (ids: string[]) => {
      const gone = library.filter((x) => ids.includes(x.id));
      setLibrary((list) => list.filter((x) => !ids.includes(x.id)));
      setPrompts((all) => gone.reduce((acc, item) => mapField(acc, item, () => ''), all));
    },

    markAllRead: () => setNotifications((list) => list.map((n) => ({ ...n, unread: false }))),
    clearNotifications: () => setNotifications([]),
  };
}

function mapField(all: Record<string, Prompt[]>, item: LibraryItem, value: (brandId: string) => string) {
  return Object.fromEntries(
    Object.entries(all).map(([brandId, list]) => [brandId, list.map((p) => (p[item.kind] === item.name ? { ...p, [item.kind]: value(brandId) } : p))]),
  );
}

type Store = ReturnType<typeof useAppState>;
const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <StoreContext.Provider value={useAppState()}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}

/** Everything a brand page needs about the open brand. */
export function useBrand(brandId: string) {
  const { brands, prompts, library, triggers } = useStore();
  return useMemo(() => {
    const brand = brands.find((b) => b.id === brandId);
    const list = prompts[brandId] ?? [];
    const names = (kind: 'persona' | 'tag') => library.filter((x) => x.kind === kind && x.brandIds.includes(brandId)).map((x) => x.name);
    return {
      brand,
      prompts: list,
      hasScans: list.some((p) => p.lastRun),
      triggers: triggers[brandId] ?? {},
      personas: names('persona'),
      tags: names('tag'),
    };
  }, [brandId, brands, prompts, library, triggers]);
}
