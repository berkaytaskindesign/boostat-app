import { useMemo } from 'react';
import type { Prompt } from '../data/types';
import type { FilterField, FilterValue } from '../ui';

const FIELDS = [['country', 'Country'], ['language', 'Language'], ['persona', 'Persona'], ['tag', 'Tag']] as const;

/** Filter fields with only the values this brand's prompts use. */
export function usePromptFields(prompts: Prompt[]): FilterField[] {
  return useMemo(() => FIELDS.map(([key, label]) => ({ key, label, options: [...new Set(prompts.map((p) => p[key]).filter(Boolean))] })), [prompts]);
}

export const matchesFilters = (p: Prompt, value: FilterValue) => FIELDS.every(([key]) => !value[key] || p[key] === value[key]);
