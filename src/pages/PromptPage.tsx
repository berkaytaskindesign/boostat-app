import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Button, Card, CardBody, Drawer, DrawerBody, DrawerCloseButton, DrawerContent, DrawerHeader, DrawerOverlay, Flex, Heading, HStack, Select,
  SimpleGrid, Stack, Table, Tag, Tbody, Td, Text, Th, Thead, Tr, VisuallyHidden, Wrap,
} from '@ds';
import { promptFacts } from '../data/brandResults';
import { BREAKDOWNS, PERCENT_TICKS, POSITION_TICKS, promptResults, scansOf, shortDate } from '../data/results';
import { PLATFORMS } from '../data/sample';
import { useOpenBrand } from '../layout/BrandLayout';
import { plural, useStore } from '../state/store';
import { LineChart, ShareBar } from '../ui/charts';
import { ButtonIcon, CellLink, Clip, EmptyState, IconTip, Kpi, KpiRow, orDash, PageHeader, PageTabs, PromptStatusText, Segmented, Spacer, TableBox } from '../ui';
import { NotFoundPage } from './NotFoundPage';

export function PromptPage() {
  const { promptId } = useParams();
  const { brand, prompts } = useOpenBrand();
  const { scanPrompts, startExport } = useStore();
  const [scan, setScan] = useState<number | null>(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [platform, setPlatform] = useState('');

  const index = prompts.findIndex((p) => p.id === promptId);
  if (index < 0) return <NotFoundPage />;
  const prompt = prompts[index];
  // Sample prompts keep their numbers when new prompts are added above them.
  const facts = promptFacts(brand, prompts, prompt);
  const scans = scansOf(prompt);
  const results = promptResults(Number(/^p(\d+)$/.exec(prompt.id)?.[1] ?? 1) - 1, scans, scan, facts);
  const trend = results.trend(platform ? PLATFORMS.indexOf(platform) : null);
  const rescan = () => scanPrompts(brand.id, [prompt.id]);

  return (
    <>
      <PageHeader title={prompt.text}
        beside={<><PromptStatusText status={prompt.status} />{prompt.tag ? <Tag size="xs"><VisuallyHidden>Tag: </VisuallyHidden>{prompt.tag}</Tag> : null}</>}
        meta={<Text color="muted-foreground">{[prompt.persona, prompt.country, prompt.language, `Created ${prompt.created}`].filter(Boolean).join(' · ')}</Text>}>
        <Button size="sm" variant="outline" leftIcon={<ButtonIcon name="Download" />} isDisabled={!prompt.lastRun} onClick={() => startExport(brand.id, 'Prompt results', results.responses)}>Export</Button>
      </PageHeader>

      {!prompt.lastRun ? (
        <EmptyState title={prompt.scanning ? 'Scanning now' : 'Not scanned yet'} action={prompt.scanning || prompt.status === 'nm' ? undefined : <Button size="sm" onClick={rescan}>Scan now</Button>}>
          {prompt.scanning ? 'Results show up here in a moment.' : prompt.status === 'nm' ? 'This reads like a keyword, so it is not scanned. Add it again as a question.' : 'Run a first scan to see how AI platforms answer this prompt.'}
        </EmptyState>
      ) : (
        <>
          {/* The scan bar sits above the numbers and tabs because it changes them. */}
          <Flex align="center" gap={3} wrap="wrap" p={2} border="1px solid" borderColor="border">
            <Segmented label="Scans" value={scan === null ? 'all' : 'one'} options={[{ value: 'one', label: 'One scan' }, { value: 'all', label: 'All scans' }]} onChange={(v) => setScan(v === 'all' ? null : 0)} />
            {scan === null ? <Text color="muted-foreground">{plural(scans.length, 'scan')}{scans.length > 1 ? `, ${shortDate(scans[scans.length - 1])} – ${scans[0]}` : `, ${scans[0]}`}</Text> : (
              <Select aria-label="Scan date" size="sm" w="auto" value={scan} onChange={(e) => setScan(Number(e.target.value))}>
                {results.scans.map((s, i) => <option key={s.date} value={i}>{s.date} · score {s.score} · mentioned {s.mentions}</option>)}
              </Select>
            )}
            <Spacer />
            <Text fontSize="xs" color="muted-foreground">Last scan {scans[0]}, 09:12</Text>
            <Button size="sm" variant="outline" leftIcon={<ButtonIcon name="Refresh" />} isLoading={prompt.scanning} loadingText="Scanning" onClick={rescan}>Scan again</Button>
          </Flex>
          <KpiRow>
            <Kpi label="Responses" value={results.responses} help={scan === null ? `${plural(scans.length, 'scan')}, ${PLATFORMS.length} platforms` : `from ${PLATFORMS.length} platforms`} />
            <Kpi label="Avg. score" value={results.score} help={results.delta} />
            <Kpi label="Unique competitors" value={results.competitors.length} help="named in the answers" />
          </KpiRow>
          <PageTabs tabs={[
            {
              label: 'Results',
              content: (
                  <TableBox>
                    <Table variant="interactive">
                      <Thead><Tr>{['Platform', 'Score', 'Rank', 'Mentioned', 'Recommended', 'Sentiment', 'Depth', 'Favorability', 'CTA', 'Coverage'].map((h) => <Th key={h} isNumeric={NUMERIC.includes(h)}>{h}</Th>)}</Tr></Thead>
                      <Tbody>
                        {results.platforms.map((r, i) => (
                          <Tr key={r.name} onClick={() => setAnswer(i)}>
                            <Td><CellLink as="button">{r.name}</CellLink></Td>
                            <Td isNumeric>{orDash(r.score)}</Td><Td isNumeric>{orDash(r.rank)}</Td><Td>{orDash(r.mentioned)}</Td><Td>{orDash(r.recommended)}</Td><Td>{orDash(r.sentiment)}</Td><Td>{orDash(r.depth)}</Td><Td>{orDash(r.favorability)}</Td><Td>{orDash(r.cta)}</Td><Td isNumeric>{orDash(r.coverage)}</Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </TableBox>
              ),
            },
            { label: 'Competitors', content: results.competitors.length ? <SimpleTable head={['Competitor', 'Mentions', 'Avg. position']} rows={results.competitors} /> : <Text color="muted-foreground">No competitors named in the answers.</Text> },
            { label: 'Sources', content: <SimpleTable head={['Site', 'Pages cited', 'Times cited']} rows={facts.sources} /> },
            {
              label: 'Search results',
              content: (
                <SimpleGrid columns={{ base: 1, xl: 2 }} spacing={6}>
                  <Stack spacing={3} minW={0}>
                    <Text>Organic search results · Google</Text>
                    <TableBox>
                      <Table>
                        <Thead><Tr><Th w="48px">#</Th><Th>Result</Th><Th>Site</Th></Tr></Thead>
                        <Tbody>{facts.google.map(([title, site], i) => <Tr key={title}><Td>{i + 1}</Td><Td><Clip w="300px">{title}</Clip></Td><Td>{site}</Td></Tr>)}</Tbody>
                      </Table>
                    </TableBox>
                  </Stack>
                  <Stack spacing={3} minW={0}>
                    <Text>People also ask</Text>
                    <TableBox><Table><Thead><Tr><Th>Question</Th></Tr></Thead><Tbody>{facts.asks.map((q) => <Tr key={q}><Td>{q}</Td></Tr>)}</Tbody></Table></TableBox>
                  </Stack>
                </SimpleGrid>
              ),
            },
            {
              label: 'Scan history',
              content: (
                <TableBox>
                  <Table>
                    <Thead><Tr><Th>Scan</Th>{PLATFORMS.map((p) => <Th key={p}>{p}</Th>)}</Tr></Thead>
                    <Tbody>
                      {results.scans.map((s) => (
                        <Tr key={s.date}><Td>{s.date}</Td>{s.cells.map((c, i) => <Td key={PLATFORMS[i]} color={c === 'Not mentioned' ? 'muted-foreground' : undefined}>{c}</Td>)}</Tr>
                      ))}
                    </Tbody>
                  </Table>
                </TableBox>
              ),
            },
            {
              label: 'Prompt analysis',
              content: (
                <>
                  <Select aria-label="Platform" size="sm" w="200px" value={platform} onChange={(e) => setPlatform(e.target.value)}>
                    <option value="">All platforms</option>
                    {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
                  </Select>
                  <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
                    <LineChart title={`Score${platform && ` · ${platform}`}`} points={trend.map((t) => ({ date: t.date, value: t.score }))} ticks={PERCENT_TICKS} note="One point per scan, from 0 to 100." />
                    <LineChart title={`Average position${platform && ` · ${platform}`}`} points={trend.map((t) => ({ date: t.date, value: t.position }))} ticks={POSITION_TICKS} format={(v) => v.toFixed(1)} note="Higher on the chart is a better position. Scans that don't name you leave a gap." />
                  </SimpleGrid>
                  <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={4}>
                    {results.breakdown(platform ? PLATFORMS.indexOf(platform) : null).map(([label, value, text]) => (
                      <Card key={label} size="sm"><CardBody><Stack spacing={3}><Text>{label}</Text><ShareBar kind={BREAKDOWNS.find((b) => b.title === label)?.kind} aria-label={label} value={value} /><Text fontSize="xs" color="muted-foreground">{text}</Text></Stack></CardBody></Card>
                    ))}
                  </SimpleGrid>
                </>
              ),
            },
          ]} />
          <AnswerDrawer results={results} scanDate={scans[scan ?? 0]} prompt={prompt.text} index={answer} onChange={setAnswer} />
        </>
      )}
    </>
  );
}

const NUMERIC = ['Score', 'Rank', 'Coverage'];

function SimpleTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <TableBox>
      <Table>
        <Thead><Tr>{head.map((h, i) => <Th key={h} isNumeric={i > 0}>{h}</Th>)}</Tr></Thead>
        <Tbody>{rows.map((r) => <Tr key={r[0]}>{r.map((c, i) => <Td key={head[i]} isNumeric={i > 0}>{orDash(c)}</Td>)}</Tr>)}</Tbody>
      </Table>
    </TableBox>
  );
}

function AnswerDrawer({ results, scanDate, prompt, index, onChange }: {
  results: ReturnType<typeof promptResults>; scanDate: string; prompt: string; index: number | null; onChange: (i: number | null) => void;
}) {
  const total = results.platforms.length;
  const r = results.platforms[index ?? 0];
  const metrics = [
    ['Score', r.score], ['Rank', r.rank], ['Mentioned', r.mentioned], ['Recommended', r.recommended], ['Sentiment', r.sentiment],
    ['Mention depth', r.depth], ['Favorability', r.favorability], ['Call to action', r.cta], ['Coverage', r.coverage],
  ];
  return (
    <Drawer isOpen={index !== null} onClose={() => onChange(null)}>
      <DrawerOverlay />
      <DrawerContent>
        <DrawerHeader pr="148px">{r.name}</DrawerHeader>
        <HStack position="absolute" top="20px" insetEnd="58px" spacing={2}>
          <IconTip label="Previous platform" icon="ChevronLeft" variant="ghost" onClick={() => onChange(((index ?? 0) + total - 1) % total)} />
          <IconTip label="Next platform" icon="ChevronRight" variant="ghost" onClick={() => onChange(((index ?? 0) + 1) % total)} />
        </HStack>
        <DrawerCloseButton />
        <DrawerBody>
          <Stack spacing={6}>
            <Text fontSize="xs" color="muted-foreground">Answer {(index ?? 0) + 1} of {total} · scan of {scanDate} · {prompt}</Text>
            <SimpleGrid columns={3} spacing={4}>
              {metrics.map(([k, v]) => <Stack key={k} spacing={1}><Text fontSize="xs" color="muted-foreground">{k}</Text><Text>{orDash(v)}</Text></Stack>)}
            </SimpleGrid>
            <Stack spacing={2}><Heading as="h3" size="sm">Full answer</Heading><Text whiteSpace="pre-line">{r.answer}</Text></Stack>
            <Stack spacing={2}><Heading as="h3" size="sm">Cited</Heading><Wrap spacing={1}>{r.cited.map((c) => <Tag key={c} size="sm">{c}</Tag>)}</Wrap></Stack>
          </Stack>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
