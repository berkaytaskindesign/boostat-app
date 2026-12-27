import { useState, type ReactNode } from 'react';
import { Box, Flex, Grid, HStack, Link, Stack, Table, Tag, Tbody, Td, Text, Th, Thead, Tr } from '@ds';
import { ALL_COMPETITORS, BREAKDOWNS, PERIOD_RANGES, PERIODS } from '../../data/results';
import { PLATFORMS } from '../../data/sample';
import { AiLogo } from '../../ui/AiLogo';
import { Legend, ShareBar, StackedColumns } from '../../ui/charts';
import { Answer, Platforms } from './AnswerCard';
import { EXAMPLES, placesOf, YOU } from './examples';

function Ask() {
  const [asked, setAsked] = useState(0);
  return (
    <>
      <Answer question={EXAMPLES[asked]} />
      <Flex gap={2} columnGap={5} wrap="wrap" color="muted-foreground" px={{ base: 4, md: 6 }} pb={{ base: 4, md: 6 }} mt="auto">
        <Text>Or ask:</Text>
        {EXAMPLES.map((e, i) => (i === asked ? null : <Link key={e.question} as="button" type="button" textAlign="start" onClick={() => setAsked(i)}>{e.question}</Link>))}
      </Flex>
    </>
  );
}

const Shares = () => (
  <Stack spacing={{ base: 5, md: 6 }} p={{ base: 4, md: 6 }} flex={1} justify="space-evenly">
    {ALL_COMPETITORS.slice(0, 6).map(([n, , share]) => (
      <Grid key={n ?? YOU} templateColumns={{ base: '1fr auto', md: '140px 1fr 40px' }} alignItems="center" columnGap={3} rowGap={2}>
        <Text>{n ?? YOU}</Text>
        <ShareBar quiet={n !== null} aria-label={n ?? YOU} value={parseInt(share, 10)} order={{ base: 1, md: 0 }} gridColumn={{ base: '1 / -1', md: 'auto' }} />
        <Text textAlign="end">{share}</Text>
      </Grid>
    ))}
  </Stack>
);

const Gaps = () => (
  <Flex flex={1} overflowX="auto" tabIndex={0} role="region" aria-label="Your place in every answer" _focusVisible={{ boxShadow: 'outline', outline: 'none' }}>
    {/* The frame draws the outer edge, so the table leaves out its own. */}
    <Table h="full" sx={{ border: 0, '& tr > *:first-of-type': { borderLeft: 0 }, '& tr > *:last-of-type': { borderRight: 0 }, '& thead th': { borderTop: 0 }, '& tbody tr:last-of-type td': { borderBottom: 0 } }}>
      <Thead><Tr><Th>Question</Th>{PLATFORMS.map((p) => <Th key={p}><HStack as="span" spacing={2}><AiLogo platform={p} /><span>{p}</span></HStack></Th>)}</Tr></Thead>
      <Tbody>
        {EXAMPLES.map((r) => (
          <Tr key={r.question}><Td whiteSpace="normal" minW="160px">{r.question}</Td>{placesOf(r).map((n, i) => <Td key={PLATFORMS[i]}>{n ? `#${n}` : <Tag>Missing</Tag>}</Td>)}</Tr>
        ))}
      </Tbody>
    </Table>
  </Flex>
);

const SENTIMENT = BREAKDOWNS.find((b) => b.kind === 'sentiment')!;
const Tone = () => (
  <Stack spacing={4} p={{ base: 4, md: 6 }}>
    <Box><StackedColumns kind="sentiment" labels={SENTIMENT.labels} columns={SENTIMENT.rows.map((values, i) => ({ label: PERIODS[i], detail: PERIOD_RANGES[i], values }))} /></Box>
    <Legend kind="sentiment" labels={SENTIMENT.labels} />
  </Stack>
);

export type Step = { title: string; text: string; caption: ReactNode; view: ReactNode };

/** What the product section shows: real parts of the app with sample data. */
export const PRODUCT_STEPS: Step[] = [
  { title: 'Ask what your customers ask', text: 'Pick a question and see what AI answers. Your brand is marked wherever it is named.', caption: <Platforms />, view: <Ask /> },
  { title: 'See who gets named instead', text: 'Compare every brand in the answers and see how often AI picks a competitor over you.', caption: 'Share of all AI answers that name each brand', view: <Shares /> },
  { title: 'Find the questions that skip you', text: 'One table shows your place in every answer, so you know which question to work on first.', caption: 'Your place in each answer, #1 is named first', view: <Gaps /> },
  { title: 'Follow the tone over time', text: 'Being named is not enough. See whether the answers speak well of you, week by week.', caption: 'Tone of the answers, by week', view: <Tone /> },
];
