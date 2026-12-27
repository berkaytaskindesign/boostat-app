import { useState } from 'react';
import { SimpleGrid, Stack, Table, Tbody, Td, Th, Thead, Tr } from '@ds';
import { answerCount, brandCompetitors, brandTrends } from '../data/brandResults';
import { type BREAKDOWNS, PERCENT_TICKS, PERIOD_RANGES, PERIODS, POSITION_TICKS } from '../data/results';
import { PLATFORMS } from '../data/sample';
import { useOpenBrand } from '../layout/BrandLayout';
import { Legend, LineChart, SegmentedBar, StackedColumns } from '../ui/charts';
import { FilterHeader } from '../ui/FilterHeader';
import { Kpi, KpiRow, PageHeader, PageTabs, Segmented, TableBox, type FilterValue } from '../ui';
import { NoScansYet } from './NoScansYet';
import { matchesFilters, usePromptFields } from './promptFilters';

export function AnalysisPage() {
  const { hasScans } = useOpenBrand();
  return hasScans ? <Analysis /> : <><PageHeader title="Analysis" /><NoScansYet page="Analysis" /></>;
}

function Analysis() {
  const { brand, prompts } = useOpenBrand();
  const [filters, setFilters] = useState<FilterValue>({});
  const fields = [{ key: 'platform', label: 'Platform', options: PLATFORMS }, ...usePromptFields(prompts)];
  const all = prompts.filter((p) => p.lastRun);
  const scanned = all.filter((p) => matchesFilters(p, filters)).length;
  const trends = brandTrends(brand.id);
  const analyses = answerCount(brand.id, all.length, scanned / all.length, filters.platform);
  return (
    <FilterHeader title="Analysis" fields={fields} value={filters} onChange={setFilters} count={scanned} details={[`${analyses} analyses`, 'Nov 12 – Dec 13, 2026']}>
      <KpiRow>
        <Kpi label="Total prompts" value={scanned} />
        <Kpi label="Total analyses" value={analyses} />
        <Kpi label="Unique competitors" value={brandCompetitors(brand, prompts).all.length - 1} />
      </KpiRow>
      <PageTabs tabs={[
        {
          label: 'Trends',
          content: (
            <SimpleGrid columns={{ base: 1, xl: 2 }} spacing={6}>
              <LineChart title="Score" badge="Improving" points={trends.score} ticks={PERCENT_TICKS} note="Average per day, from 0 to 100." height={280} />
              <LineChart title="Average position" badge="Improving" points={trends.position} ticks={POSITION_TICKS} format={(v) => v.toFixed(1)} note="Higher on the chart is a better position." height={280} />
            </SimpleGrid>
          ),
        },
        ...trends.breakdowns.map((b) => ({ label: b.title, content: <Breakdown {...b} /> })),
      ]} />
    </FilterHeader>
  );
}

function Breakdown({ title, kind, labels, rows }: (typeof BREAKDOWNS)[number]) {
  const [view, setView] = useState<'week' | 'total' | 'table'>('week');
  const average = labels.map((_, i) => Math.round(rows.reduce((sum, r) => sum + r[i], 0) / rows.length));
  return (
    <Stack spacing={5}>
      {/* No heading: the tab above already names the chart. */}
      <Segmented label="View" value={view} options={[{ value: 'week', label: 'By week' }, { value: 'total', label: 'Cumulative' }, { value: 'table', label: 'Table' }]} onChange={setView} />
      {view === 'week' ? <StackedColumns kind={kind} labels={labels} columns={rows.map((values, i) => ({ label: PERIODS[i], detail: PERIOD_RANGES[i], values }))} /> : null}
      {view === 'total' ? <SegmentedBar kind={kind} labels={labels} values={average} detail={`${title}, average of all weeks`} /> : null}
      {view === 'table' ? (
        <TableBox>
          <Table>
            <Thead><Tr><Th>Week of</Th>{PERIODS.map((p) => <Th key={p} isNumeric>{p}</Th>)}</Tr></Thead>
            <Tbody>{labels.map((l, i) => <Tr key={l}><Td>{l}</Td>{rows.map((r, k) => <Td key={PERIODS[k]} isNumeric>{r[i]}%</Td>)}</Tr>)}</Tbody>
          </Table>
        </TableBox>
      ) : null}
      {view === 'table' ? null : <Legend kind={kind} labels={labels} values={view === 'total' ? average : undefined} />}
    </Stack>
  );
}
