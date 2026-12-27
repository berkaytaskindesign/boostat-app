import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Button, Flex, Grid, Heading, HStack, ListItem, SimpleGrid, Stack, Table, Tag, Tbody, Td, Text, Th, Thead, Tr, UnorderedList, VisuallyHidden } from '@ds';
import { answerCount, brandCompetitors } from '../data/brandResults';
import { SEGMENTS, type Segment } from '../data/results';
import { COUNTRIES, LANGUAGES, PLATFORMS } from '../data/sample';
import { useOpenBrand } from '../layout/BrandLayout';
import { plural, useStore } from '../state/store';
import { ShareBar } from '../ui/charts';
import { FilterHeader } from '../ui/FilterHeader';
import { ButtonIcon, cell, CellLink, Clip, Kpi, KpiRow, orDash, PageHeader, Pager, PageTabs, Segmented, TableBox, type FilterValue } from '../ui';
import { NoScansYet } from './NoScansYet';
import { matchesFilters, usePromptFields } from './promptFilters';

const PAGE_SIZE = 10;

export function CompetitorsPage() {
  const { hasScans } = useOpenBrand();
  return hasScans ? <Competitors /> : <><PageHeader title="Competitors" /><NoScansYet page="Competitors" /></>;
}

function Competitors() {
  const { brand, prompts } = useOpenBrand();
  const [period, setPeriod] = useState<'90' | 'all'>('90');
  const [filters, setFilters] = useState<FilterValue>({});
  const [dismissed, setDismissed] = useState<string[]>([]);
  const fields = [{ key: 'platform', label: 'Platform', options: PLATFORMS }, ...usePromptFields(prompts)];
  const recent = period === '90';
  const results = brandCompetitors(brand, prompts);
  const own = results.all.findIndex(([name]) => name === null);
  const [, , share, first] = results.all[own];
  const allTime = (value: string, less: number) => (recent ? value : `${parseInt(value, 10) - less}%`);
  const insights = prompts.filter((p) => results.insights[p.id] && matchesFilters(p, filters)).map((p) => ({ prompt: p, data: results.insights[p.id] }));
  const all = prompts.filter((p) => results.insights[p.id]).length;
  const answers = Math.round(answerCount(brand.id, all, insights.length / (all || 1), filters.platform) * (recent ? 1 : 1.3));

  return (
    <FilterHeader
      title="Competitors" fields={fields} value={filters} onChange={setFilters}
      count={insights.length} details={[`${answers} AI answers`, PLATFORMS.join(', ')]}
      period={<Segmented label="Period" value={period} options={[{ value: '90', label: 'Last 90 days' }, { value: 'all', label: 'All time' }]} onChange={setPeriod} />}
    >
      <KpiRow>
        <Kpi label="Named in answers" value={allTime(share, 3)} help={`#${own + 1} of ${results.all.length} brands`} />
        <Kpi label="Named first" value={allTime(first, 1)} help="of all answers" />
        <Kpi label="Missing in" value={`${insights.filter((r) => r.data[0] === 'Missing').length} of ${insights.length}`} help="prompts" />
        <Kpi label="Competitors named" value={results.all.length - 1} help="different brands" />
      </KpiRow>
      <PageTabs tabs={[
        { label: 'Overview', content: <Overview results={results} /> },
        { label: 'Prompt insights', content: <Insights rows={insights} /> },
        { label: 'Suggested prompts', content: <Suggestions suggested={results.suggested} dismissed={dismissed} onDismissed={setDismissed} /> },
      ]} />
    </FilterHeader>
  );
}

function Overview({ results }: { results: ReturnType<typeof brandCompetitors> }) {
  const { brand } = useOpenBrand();
  const [page, setPage] = useState(0);
  const name = (n: string | null) => (n === null ? <HStack as="span" spacing={2}><span>{brand.name}</span><Tag size="xs" variant="outline">You</Tag></HStack> : n);
  return (
    <Stack spacing={6}>
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8}>
        <Stack as="section" spacing={4}>
          <Heading as="h2" size="md">Who AI mentions most</Heading>
          {results.all.slice(0, 6).map(([n, , share]) => (
            <Grid key={n ?? 'you'} templateColumns={{ base: '1fr auto', md: '180px 1fr 40px' }} alignItems="center" columnGap={3} rowGap={2}>
              <Text as="div">{name(n)}</Text>
              <ShareBar quiet={n !== null} aria-label={n ?? brand.name} value={parseInt(share, 10)} order={{ base: 1, md: 0 }} gridColumn={{ base: '1 / -1', md: 'auto' }} />
              <Text textAlign="end">{share}</Text>
            </Grid>
          ))}
          <Text fontSize="xs" color="muted-foreground">Share of AI answers that name each brand.</Text>
        </Stack>
        <Stack as="section" spacing={4}>
          <Heading as="h2" size="md">Where you stand</Heading>
          <UnorderedList>{results.standing.map((s) => <ListItem key={s}>{s}</ListItem>)}</UnorderedList>
        </Stack>
      </SimpleGrid>
      <Stack as="section" spacing={3}>
        <Heading as="h2" size="md">By AI platform</Heading>
        <TableBox>
          <Table>
            <Thead><Tr><Th>Brand</Th>{PLATFORMS.map((p) => <Th key={p} isNumeric>{p}</Th>)}</Tr></Thead>
            <Tbody>{results.platforms.map(([n, shares]) => <Tr key={n ?? 'you'}><Td>{name(n)}</Td>{shares.map((s, i) => <Td key={PLATFORMS[i]} isNumeric>{s}%</Td>)}</Tr>)}</Tbody>
          </Table>
        </TableBox>
        <Text fontSize="xs" color="muted-foreground">Share of each platform's answers that name the brand.</Text>
      </Stack>
      <Stack as="section" spacing={3}>
        <Heading as="h2" size="md">All competitors</Heading>
        <TableBox>
          <Table>
            <Thead><Tr><Th w="48px">#</Th><Th>Brand</Th><Th isNumeric>Mentions</Th><Th isNumeric>Share of answers</Th><Th isNumeric>Named first</Th><Th isNumeric>Avg. position</Th></Tr></Thead>
            <Tbody>
              {results.all.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map(([n, mentions, share, first, position], i) => (
                <Tr key={n ?? 'you'}><Td>{page * PAGE_SIZE + i + 1}</Td><Td>{name(n)}</Td><Td isNumeric>{mentions}</Td><Td isNumeric>{share}</Td><Td isNumeric>{first}</Td><Td isNumeric>{position}</Td></Tr>
              ))}
            </Tbody>
          </Table>
        </TableBox>
        <Pager page={page} size={PAGE_SIZE} total={results.all.length} unit="brands" onChange={setPage} />
      </Stack>
    </Stack>
  );
}

function Insights({ rows }: { rows: { prompt: { id: string; text: string }; data: [Segment, string, string, number] }[] }) {
  const { brand } = useOpenBrand();
  const navigate = useNavigate();
  const [segment, setSegment] = useState<Segment | 'All'>('All');
  const shown = rows.filter((r) => segment === 'All' || r.data[0] === segment);
  const options = [{ value: 'All' as const, label: 'All', count: rows.length }, ...SEGMENTS.map((s) => ({ value: s, label: s, count: rows.filter((r) => r.data[0] === s).length }))];
  return (
    <Stack spacing={3}>
      <Segmented<Segment | 'All'> label="Segment" value={segment} options={options} onChange={setSegment} />
      <TableBox>
        <Table variant={shown.length ? 'interactive' : 'simple'}>
          <Thead><Tr><Th>Prompt</Th><Th>Segment</Th><Th isNumeric>Best position</Th><Th isNumeric>Platforms naming you</Th><Th isNumeric>Competitors named</Th></Tr></Thead>
          <Tbody>
            {shown.map(({ prompt, data }) => (
              <Tr key={prompt.id} onClick={() => navigate(`/brands/${brand.id}/prompts/${prompt.id}`)}>
                <Td><Clip><CellLink as={RouterLink} to={`/brands/${brand.id}/prompts/${prompt.id}`} onClick={(e) => e.stopPropagation()}>{prompt.text}</CellLink></Clip></Td>
                <Td><Tag size="xs">{data[0]}</Tag></Td><Td isNumeric>{orDash(data[1])}</Td><Td isNumeric>{data[2]}</Td><Td isNumeric>{data[3]}</Td>
              </Tr>
            ))}
            {shown.length ? null : <Tr><Td colSpan={5} color="muted-foreground">No prompts in this segment.</Td></Tr>}
          </Tbody>
        </Table>
      </TableBox>
    </Stack>
  );
}

function Suggestions({ suggested, dismissed, onDismissed }: { suggested: [string, string][]; dismissed: string[]; onDismissed: (texts: string[]) => void }) {
  const { brand } = useOpenBrand();
  const { addPrompts, notify } = useStore();
  const left = suggested.filter(([text]) => !dismissed.includes(text));
  return (
    <Stack spacing={3}>
      <Flex align="center" justify="space-between" gap={3} wrap="wrap">
        <Text color="muted-foreground">{plural(left.length, 'suggestion')}, written by AI. Nothing is scanned until you add it.</Text>
        <Button size="sm" variant="outline" leftIcon={<ButtonIcon name="AiGenerate" />} onClick={() => { onDismissed([]); notify('New suggestions written'); }}>Suggest more</Button>
      </Flex>
      <TableBox cards>
        <Table>
          <Thead><Tr><Th>Suggested prompt</Th><Th>Source</Th><Th w="1%"><VisuallyHidden>Actions</VisuallyHidden></Th></Tr></Thead>
          <Tbody>
            {left.map(([text, source]) => (
              <Tr key={text}>
                <Td {...cell.title}>{text}</Td><Td {...cell.fact('Source')}><Tag size="xs">{source}</Tag></Td>
                <Td {...cell.fact('Actions')}>
                  <HStack>
                    <Button size="sm" variant="ghost" onClick={() => onDismissed([...dismissed, text])}>Dismiss</Button>
                    <Button size="sm" variant="outline" leftIcon={<ButtonIcon name="Add" />} onClick={() => {
                      addPrompts(brand.id, [{ text, country: COUNTRIES[0], language: LANGUAGES[0], persona: '', tag: '' }]);
                      onDismissed([...dismissed, text]);
                      notify(`Prompt added to ${brand.name}`);
                    }}>Add prompt</Button>
                  </HStack>
                </Td>
              </Tr>
            ))}
            {left.length ? null : <Tr><Td colSpan={3} {...cell.message} color="muted-foreground">No suggestions left. Use Suggest more.</Td></Tr>}
          </Tbody>
        </Table>
      </TableBox>
    </Stack>
  );
}
