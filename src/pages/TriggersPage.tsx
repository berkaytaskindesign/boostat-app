import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { Box, Button, Radio, RadioGroup, Stack, Table, Tbody, Td, Text, Th, Thead, Tr } from '@ds';
import type { Frequency, Prompt } from '../data/types';
import { useOpenBrand } from '../layout/BrandLayout';
import { plural, useStore } from '../state/store';
import { ButtonIcon, cell, Clip, Dash, Dialog, Kpi, KpiRow, PageHeader, PageTabs, SearchField, SelectAll, SelectRow, Spacer, TableBox, Toolbar, useSelection } from '../ui';
import { NoScansYet } from './NoScansYet';

const FREQUENCIES: { value: Frequency; runs: number; cost: string }[] = [
  { value: 'Daily', runs: 30, cost: 'about 30 credits a month each' },
  { value: 'Weekly', runs: 4, cost: 'about 4 credits a month each' },
  { value: 'Monthly', runs: 1, cost: '1 credit a month each' },
];

export function TriggersPage() {
  const { brand, prompts, triggers } = useOpenBrand();
  if (brand.sharedBy) return <Navigate to="../prompts" replace />;
  const active = prompts.filter((p) => p.status === 'on');
  const scheduled = active.filter((p) => triggers[p.id]);
  const ready = active.filter((p) => !triggers[p.id]);
  return (
    <>
      <PageHeader title="Triggers" />
      {prompts.length ? (
        <>
          <KpiRow>
            <Kpi label="Active prompts" value={active.length} />
            <Kpi label="Ready for triggers" value={ready.length} />
            <Kpi label="Active triggers" value={scheduled.length} />
          </KpiRow>
          <PageTabs tabs={[
            { label: 'Ready for triggers', count: ready.length, content: <Ready prompts={ready} /> },
            {
              label: 'Active triggers',
              count: scheduled.length,
              content: (
                <TableBox cards>
                  <Table>
                    <Thead><Tr><Th>Prompt</Th><Th>Frequency</Th><Th>Next run</Th><Th>Created</Th></Tr></Thead>
                    <Tbody>
                      {scheduled.map((p) => <Tr key={p.id}><Td {...cell.title}><Clip>{p.text}</Clip></Td><Td {...cell.fact('Frequency')}>{triggers[p.id].frequency}</Td><Td {...cell.fact('Next run')}>{triggers[p.id].next}</Td><Td>{triggers[p.id].created}</Td></Tr>)}
                      {scheduled.length ? null : <Tr><Td colSpan={4} {...cell.message} color="muted-foreground">No triggers yet. Tick prompts under Ready for triggers to schedule them.</Td></Tr>}
                    </Tbody>
                  </Table>
                </TableBox>
              ),
            },
          ]} />
        </>
      ) : <NoScansYet page="Triggers" />}
    </>
  );
}

function Ready({ prompts }: { prompts: Prompt[] }) {
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const rows = prompts.filter((p) => p.text.toLowerCase().includes(query.trim().toLowerCase()));
  const selection = useSelection(rows.map((p) => p.id), prompts.map((p) => p.id));
  return (
    <Stack spacing={2}>
      <Toolbar selection={selection} bulk={<><Spacer /><Button size="sm" leftIcon={<ButtonIcon name="Time" />} onClick={() => setCreating(true)}>Create triggers</Button></>}>
        <SearchField label="Search prompts" value={query} onChange={setQuery} />
      </Toolbar>
      <TableBox cards>
        <Table>
          <Thead><Tr><Th w="48px" {...cell.select}><SelectAll selection={selection} /></Th><Th>Prompt</Th><Th>Country</Th><Th>Persona</Th><Th>Created</Th></Tr></Thead>
          <Tbody>
            {rows.map((p) => (
              <Tr key={p.id} bg={selection.has(p.id) ? 'accent' : undefined}>
                <Td {...cell.select}><SelectRow selection={selection} id={p.id} label={p.text} /></Td><Td {...cell.title}><Clip>{p.text}</Clip></Td><Td {...cell.fact('Country')}>{p.country}</Td><Td {...cell.fact('Persona')}>{p.persona || <Dash />}</Td><Td>{p.created}</Td>
              </Tr>
            ))}
            {rows.length ? null : <Tr><Td colSpan={5} {...cell.message} color="muted-foreground">{prompts.length ? 'No prompts match.' : 'Every active prompt has a trigger.'}</Td></Tr>}
          </Tbody>
        </Table>
      </TableBox>
      {creating ? <CreateTriggers prompts={prompts.filter((p) => selection.has(p.id))} onClose={() => setCreating(false)} /> : null}
    </Stack>
  );
}

function CreateTriggers({ prompts, onClose }: { prompts: Prompt[]; onClose: () => void }) {
  const { brand } = useOpenBrand();
  const { createTriggers, credits, notify } = useStore();
  const [, setParams] = useSearchParams();
  const [frequency, setFrequency] = useState<Frequency>('Weekly');
  const cost = prompts.length * (FREQUENCIES.find((f) => f.value === frequency)?.runs ?? 0);
  const title = `Create ${plural(prompts.length, 'trigger')}`;
  const create = () => {
    createTriggers(brand.id, prompts.map((p) => p.id), frequency);
    notify(`${plural(prompts.length, 'trigger')} created`);
    setParams({ tab: 'active-triggers' }, { replace: true });
    onClose();
  };
  return (
    <Dialog title={title} onClose={onClose} footer={<><Button size="sm" variant="outline" onClick={onClose}>Cancel</Button><Button size="sm" onClick={create}>{title}</Button></>}>
      <Stack spacing={6}>
        <TableBox>
          <Table size="sm" variant="minimal">
            <Thead><Tr><Th>Prompt</Th><Th>Country</Th><Th>Persona</Th></Tr></Thead>
            <Tbody>{prompts.map((p) => <Tr key={p.id}><Td><Clip w="280px">{p.text}</Clip></Td><Td>{p.country}</Td><Td>{p.persona || <Dash />}</Td></Tr>)}</Tbody>
          </Table>
        </TableBox>
        <Stack spacing={3}>
          <Text id="how-often">How often</Text>
          <RadioGroup aria-labelledby="how-often" value={frequency} onChange={(v) => setFrequency(v as Frequency)}>
            <Stack spacing={3}>
              {FREQUENCIES.map((f) => <Radio key={f.value} value={f.value}><Text as="span">{f.value}</Text><Text as="span" color="muted-foreground"> · {f.cost}</Text></Radio>)}
            </Stack>
          </RadioGroup>
        </Stack>
        <Box p={3} bg="accent" aria-live="polite">
          <Text>{plural(prompts.length, 'prompt')}, {frequency.toLowerCase()}: about {plural(cost, 'credit')} a month.</Text>
          {cost > credits ? <Text color="muted-foreground">That's more than the {plural(credits, 'credit')} you have. Scheduled scans pause when credits run out.</Text> : null}
        </Box>
      </Stack>
    </Dialog>
  );
}
