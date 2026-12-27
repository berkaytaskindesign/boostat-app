import { useRef, type ReactNode } from 'react';
import { Button, Flex, HStack, Stack, Text } from '@ds';
import { plural } from '../state/store';
import { EmptyState, Filters, FilterTags, PageHeader, type FilterField, type FilterValue } from '.';

/**
 * Header for a page where the filters change everything on it. Filters for a single table go in its Toolbar instead.
 * `count` and `details` say what the numbers are based on. `children` is the rest of the page, replaced by a message when nothing matches.
 */
export function FilterHeader({ title, period, count, details, fields, value, onChange, children }: {
  title: string; period?: ReactNode; count: number; details: string[]; fields: FilterField[]; value: FilterValue; onChange: (v: FilterValue) => void; children: ReactNode;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const active = fields.some((f) => value[f.key]);
  const empty = active && count === 0;
  return (
    <>
      <PageHeader title={title} meta={<Text fontSize="xs" color="muted-foreground" aria-live="polite">{[`Based on ${plural(count, 'prompt')}`, ...(empty ? [] : details)].join(' · ')}</Text>}>
        {/* Room for one row of tags is always there, so the page doesn't move when the first filter is picked. */}
        <Stack spacing={1} minW={0} align={{ base: 'flex-start', md: 'flex-end' }} minH={{ md: '64px' }} maxW={{ base: 'full', md: '360px', xl: '560px' }}>
          <HStack spacing={2} minH="36px">{period}<Filters fields={fields} value={value} onChange={onChange} buttonRef={button} hideTags /></HStack>
          {active ? <Flex align="center" justify={{ md: 'flex-end' }} gap={2} wrap="wrap"><FilterTags fields={fields} value={value} onChange={onChange} buttonRef={button} /></Flex> : null}
        </Stack>
      </PageHeader>
      {empty ? (
        <EmptyState title="No prompts match these filters" action={<Button size="sm" variant="outline" onClick={() => { onChange({}); button.current?.focus(); }}>Clear filters</Button>}>
          Remove a filter to see results again.
        </EmptyState>
      ) : children}
    </>
  );
}
