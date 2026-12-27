import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Flex, Heading, SimpleGrid, Stack, Table, Tbody, Td, Text, Th, Thead, Tr } from '@ds';
import { COMPARE_DATA, COMPARE_METRICS, compareTrend, PERCENT_TICKS, POSITION_TICKS } from '../data/results';
import { plural, useStore } from '../state/store';
import { LineChart } from '../ui/charts';
import { EmptyState, PageHeader, PageTabs, Picker, TableBox } from '../ui';

const format = (metric: number, value: number) => (COMPARE_METRICS[metric].lowerIsBetter ? value.toFixed(1) : `${value}${COMPARE_METRICS[metric].unit}`);

/** Drops buttons level with the fields, past their labels. */
const LABEL_SPACE = '28px';

/** The compared pair lives in the URL (?a=…&b=…), so a comparison can be shared. */
export function ComparePage() {
  const { brands, prompts } = useStore();
  const [params, setParams] = useSearchParams();
  const [a, setA] = useState(params.get('a') ?? '');
  const [b, setB] = useState(params.get('b') ?? '');
  const find = (id: string | null) => brands.find((x) => x.id === id);

  const first = find(params.get('a'));
  const second = find(params.get('b'));
  const [dataA, dataB] = [COMPARE_DATA[first?.id ?? ''], COMPARE_DATA[second?.id ?? '']];
  const [tried, setTried] = useState(false);
  const same = Boolean(a && a === b);
  const missing = (id: string) => (tried && !id ? 'Pick a brand.' : undefined);
  const unscanned = [first, second].filter((x) => x && !COMPARE_DATA[x.id]).map((x) => x?.name);

  const options = brands.map((x) => ({
    value: x.id,
    label: `${x.name}${x.sharedBy ? ' (shared)' : ''} · ${COMPARE_DATA[x.id] ? `${plural(prompts[x.id].length, 'prompt')} · ${COMPARE_DATA[x.id].analyses} analyses` : 'no scans yet'}`,
  }));

  return (
    <Stack as="main" spacing={6} p={{ base: 4, md: 6 }}>
      <PageHeader title="Brand Comparison" />
      <Stack spacing={2}>
        <Flex align="flex-start" gap={3} wrap={{ base: 'wrap', lg: 'nowrap' }} maxW="1000px">
          <Picker label="First brand" empty="Pick a brand" options={options} value={a} onChange={setA} error={missing(a)} />
          <Text lineHeight="32px" mt={LABEL_SPACE} color="muted-foreground">vs</Text>
          <Picker label="Second brand" empty="Pick a brand" options={options} value={b} onChange={setB} error={same ? 'Pick two different brands.' : missing(b)} />
          <Button size="sm" flex="none" mt={LABEL_SPACE} onClick={() => { setTried(true); if (a && b && !same) setParams({ a, b }); }}>Compare</Button>
          {a || b ? <Button size="sm" flex="none" mt={LABEL_SPACE} variant="outline" onClick={() => { setTried(false); setA(''); setB(''); setParams({}); }}>Reset</Button> : null}
        </Flex>
      </Stack>
      {!first || !second ? <EmptyState title="Nothing to compare yet">Pick two brands and press Compare.</EmptyState>
        : unscanned.length ? <EmptyState title={`${unscanned.join(' and ')} has no scan data to compare yet`}>Run a scan on its prompts first, then compare again.</EmptyState>
          : (
            <>
              <Stack as="section" spacing={3}>
                <Heading as="h2" size="md">At a glance</Heading>
                <TableBox>
                  <Table>
                    <Thead><Tr><Th>Metric</Th><Th isNumeric>{first.name}</Th><Th isNumeric>{second.name}</Th><Th>Leader</Th></Tr></Thead>
                    <Tbody>
                      {COMPARE_METRICS.map((m, i) => {
                        const [x, y] = [dataA.values[i], dataB.values[i]];
                        const leader = x === y ? null : (m.lowerIsBetter ? x < y : x > y) ? first : second;
                        return (
                          <Tr key={m.label}>
                            <Td>{m.label}</Td>
                            <Td isNumeric color={leader === second ? 'muted-foreground' : undefined}>{format(i, x)}</Td>
                            <Td isNumeric color={leader === first ? 'muted-foreground' : undefined}>{format(i, y)}</Td>
                            <Td>{leader?.name ?? 'Tie'}</Td>
                          </Tr>
                        );
                      })}
                    </Tbody>
                  </Table>
                </TableBox>
                <Text fontSize="xs" color="muted-foreground">Based on {dataA.analyses} and {dataB.analyses} analyses · Nov 12 – Dec 13, 2026. For average position, lower is better.</Text>
              </Stack>
              <Stack as="section" spacing={3}>
                <Heading as="h2" size="md">In detail</Heading>
                <PageTabs param="metric" tabs={COMPARE_METRICS.map((m, i) => ({
                  label: m.label,
                  content: (
                    <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
                      {[first, second].map((x) => (
                        <LineChart key={x.id} title={x.name} value={format(i, COMPARE_DATA[x.id].values[i])} points={compareTrend(x.id, i)} ticks={m.lowerIsBetter ? POSITION_TICKS : PERCENT_TICKS}
                          format={(v) => format(i, v)} note={`The large number is the average for the period.${m.lowerIsBetter ? ' Higher on the chart is a better position.' : ''}`} />
                      ))}
                    </SimpleGrid>
                  ),
                }))} />
              </Stack>
            </>
          )}
    </Stack>
  );
}
