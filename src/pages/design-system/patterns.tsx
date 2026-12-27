import { useState } from 'react';
import { Button, HStack, Input, Stack, Text } from '@ds';
import { SideLink } from '../../layout/SideLink';
import { Legend, LineChart, SegmentedBar, ShareBar, StackedColumns } from '../../ui/charts';
import { ButtonIcon, Chips, Dash, EmptyState, Filters, Kpi, KpiRow, PageHeader, IconTip, Pager, SearchField, Segmented, SelectRow, Spacer, StatusText, Toolbar, useSelection, type FilterValue } from '../../ui';
import { FilterHeader } from '../../ui/FilterHeader';
import type { Entry } from './types';

const UI = 'src/ui/index.tsx';
const SENTIMENT = ['Positive', 'Neutral', 'Negative'];
const DEPTH = ['In-depth', 'Brief', 'Passing'];

function ToolbarDemo() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<FilterValue>({ country: 'Belgium' });
  const selection = useSelection(['a']);
  return (
    <Stack spacing={3}>
      <Toolbar selection={selection} bulk={<><Spacer /><Button size="sm" variant="ghost" leftIcon={<ButtonIcon name="TrashCan" />} onClick={selection.clear}>Delete</Button></>}>
        <SearchField label="Search prompts" value={query} onChange={setQuery} />
        <Filters fields={[{ key: 'country', label: 'Country', options: ['Belgium', 'Netherlands'] }]} value={filters} onChange={setFilters} />
      </Toolbar>
      <HStack><SelectRow selection={selection} id="a" label="this row" /><Text>Tick to see the bulk actions</Text></HStack>
    </Stack>
  );
}
function FilterHeaderDemo() {
  const [period, setPeriod] = useState('recent');
  const [filters, setFilters] = useState<FilterValue>({ country: 'Belgium' });
  return (
    <FilterHeader title="Competitors" count={filters.country ? 4 : 10} details={['240 AI answers']} value={filters} onChange={setFilters}
      fields={[{ key: 'country', label: 'Country', options: ['Belgium', 'Netherlands'] }]}
      period={<Segmented label="Period" value={period} options={[{ value: 'recent', label: 'Last 90 days' }, { value: 'all', label: 'All time' }]} onChange={setPeriod} />}>
      {null}
    </FilterHeader>
  );
}
function TypedListDemo() {
  const [list, setList] = useState(['Best e-bike shop in Utrecht']);
  const [draft, setDraft] = useState('');
  return (
    <Stack spacing={3}>
      <HStack as="form" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) setList([draft.trim(), ...list]); setDraft(''); }}>
        <Input size="sm" aria-label="New prompt" placeholder="Type a prompt" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <IconTip label="Add to prompts" icon="Add" type="submit" />
      </HStack>
      {list.map((text, i) => <HStack key={i}><Input size="sm" aria-label={`Prompt ${i + 1}`} value={text} onChange={(e) => setList(list.map((t, k) => (k === i ? e.target.value : t)))} /><IconTip label="Remove" icon="Close" variant="ghost" onClick={() => setList(list.filter((_, k) => k !== i))} /></HStack>)}
    </Stack>
  );
}
function PagerDemo() {
  const [page, setPage] = useState(0);
  return <Pager page={page} size={10} total={24} unit="brands" onChange={setPage} />;
}

export const patterns: Entry[] = [
  {
    id: 'page-header', title: 'Page header', keywords: 'filter period based on', source: UI, about: 'Title on the left, page actions on the right, and an optional quiet line below. Filters that change the whole page go here. Filters for one table go in the Toolbar above it.',
    examples: [{
      title: 'Page header', code: '<PageHeader title="All brands"><Button size="sm">Add brand</Button></PageHeader>',
      render: () => <PageHeader title="All brands" meta={<Text color="muted-foreground">8 brands</Text>}><Button size="sm" leftIcon={<ButtonIcon name="Add" />}>Add brand</Button></PageHeader>,
    }, {
      title: 'With filters', wide: true, note: 'The line below says what the numbers are based on. Picked filters show under the buttons.', render: () => <FilterHeaderDemo />,
      code: '<FilterHeader title="Competitors" period={…} count={10} details={[…]} fields={fields} value={filters} onChange={setFilters}>…</FilterHeader>',
    }],
  },
  {
    id: 'side-menu', title: 'Side menu', keywords: 'navigation sidebar', source: 'src/layout/SideLink.tsx', about: 'The current page has a tint and an ink line, so it never depends on the tint alone. Links sit directly under each other. On a phone the menu is a row and the line goes below.',
    examples: [{ title: 'Side menu', render: () => <Stack spacing={0} direction={{ base: 'row', md: 'column' }} maxW={{ md: '180px' }}>{['Prompts', 'Competitors', 'Analysis'].map((p) => <SideLink key={p} to="/design-system/side-menu" active={p === 'Prompts'}>{p}</SideLink>)}</Stack>, code: '<SideLink to={url} active={isCurrent}>Prompts</SideLink>' }],
  },
  {
    id: 'typed-list', title: 'List you type', keywords: 'input add prompts', source: 'src/dialogs/AddPromptsDialog.tsx', about: 'One field to add with, and each added item is a field of the same height, so it can be changed in place.',
    examples: [{ title: 'List you type', render: () => <TypedListDemo /> }],
  },
  {
    id: 'number-cards', title: 'Number cards', keywords: 'kpi stat', source: UI, about: 'Four columns on desktop, two on a phone. Labels, numbers and second lines each line up across the row, also when one wraps. Give every card a second line, or none of them.',
    examples: [{ title: 'Number cards', wide: true, render: () => <KpiRow><Kpi label="Named in answers" value="34%" help="#3 of 14 brands" /><Kpi label="Named first" value="9%" help="of all answers" /><Kpi label="Competitors named in all answers" value={13} help="different brands" /></KpiRow>, code: '<KpiRow><Kpi label="Named first" value="9%" help="of all answers" /></KpiRow>' }],
  },
  {
    id: 'toolbar', title: 'Toolbar', keywords: 'filter bulk selection pager', source: UI, about: 'Sits 12px above a table. Selecting rows swaps it for bulk actions, so the table never moves.',
    examples: [
      { title: 'Search, filters and bulk actions', wide: true, render: () => <ToolbarDemo />, code: '<Toolbar selection={selection} bulk={…}>\n  <SearchField … />\n  <Filters … />\n</Toolbar>' },
      { title: 'Page numbers', render: () => <PagerDemo />, code: '<Pager page={page} size={10} total={24} unit="brands" onChange={setPage} />' },
    ],
  },
  {
    id: 'values', title: 'Statuses and values', keywords: 'dash empty chips failed', source: UI, about: 'How tables show a state, an empty value and a list of names.',
    examples: [
      { title: 'Status', note: 'Icon and word, so it never depends on colour.', render: () => <Stack spacing={3}><StatusText tone="success">Done</StatusText><StatusText tone="error">Failed</StatusText><StatusText>Not meaningful</StatusText></Stack>, code: '<StatusText tone="error">Failed</StatusText>' },
      { title: 'Empty value', render: () => <Dash />, code: 'prompt.persona || <Dash />' },
      { title: 'Several names', render: () => <Chips values={['Verde', 'Verde Markt', 'Verde Groceries']} />, code: '<Chips values={brand.aliases} />' },
    ],
  },
  {
    id: 'empty-state', title: 'Empty state', source: UI, about: 'Says what will be here and gives the next step.',
    examples: [{ title: 'Empty state', render: () => <EmptyState title="No prompts yet" action={<Button size="sm">Add prompt</Button>}>Add one to see where the brand shows up.</EmptyState>, code: '<EmptyState title="No prompts yet" action={…}>…</EmptyState>' }],
  },
  {
    id: 'charts', title: 'Charts', keywords: 'line bar graph legend', source: 'src/ui/charts.tsx', about: 'Teal, ink and clay for positive, neutral and negative. Three shades of mulberry for everything else, strongest first. Lines have a light tint under them.',
    examples: [
      { title: 'Line', render: () => <LineChart title="Score" badge="Improving" ticks={[0, 25, 50, 75, 100]} points={[44, 47, 46, 51, 55, 58].map((value, i) => ({ date: `Dec ${i * 2 + 1}`, value }))} />, code: '<LineChart title="Score" points={points} ticks={[0, 25, 50, 75, 100]} />' },
      { title: 'Columns', render: () => <Stack spacing={3}><StackedColumns kind="sentiment" height={180} labels={SENTIMENT} columns={[{ label: 'Dec 3', detail: 'Dec 3 – 9', values: [60, 32, 8] }, { label: 'Dec 10', detail: 'Dec 10 – 13', values: [64, 29, 7] }]} /><Legend kind="sentiment" labels={SENTIMENT} /></Stack>, code: '<StackedColumns kind="sentiment" labels={labels} columns={columns} />' },
      { title: 'Without good and bad', render: () => <Stack spacing={3}><SegmentedBar labels={DEPTH} values={[33, 43, 24]} detail="Mention depth" /><Legend labels={DEPTH} /><ShareBar aria-label="Your brand" value={34} /><ShareBar aria-label="Competitor" value={46} quiet /></Stack>, code: '<ShareBar aria-label={brand.name} value={34} quiet={!isYou} />' },
      { title: 'One bar', render: () => <Stack spacing={3}><SegmentedBar kind="sentiment" labels={SENTIMENT} values={[58, 28, 14]} detail="Sentiment" /><Legend kind="sentiment" labels={SENTIMENT} values={[58, 28, 14]} /></Stack>, code: '<SegmentedBar kind="sentiment" labels={labels} values={[58, 28, 14]} detail="Sentiment" />' },
    ],
  },
];
