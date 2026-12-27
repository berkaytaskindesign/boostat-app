import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Flex, Heading, HStack, Link, SimpleGrid, Stack, Table, Tbody, Td, Text, Th, Thead, Tr } from '@ds';
import { PERCENT_TICKS } from '../../data/results';
import { Segmented } from '../../ui';
import { AiLogo } from '../../ui/AiLogo';
import { LineChart, type TrendPoint } from '../../ui/charts';
import { Wordmark } from '../../ui/Logo';
import { HeroActions, LandingShell, Start, Wide } from './parts';

const NAV = [['Features', '#features'], ['Brand Tracking', '#brand-tracking'], ['Competitor Intel', '#competitor-analysis']];
const PLATFORMS = [['Gemini', 'Gemini'], ['OpenAI', 'ChatGPT'], ['Claude', 'Claude'], ['Perplexity', 'Perplexity']];

// The demo dashboard on boostat.ai, December 2 to 26.
const TOTALS = [['Total prompts', '53'], ['Total analyses', '242'], ['Unique competitors', '40']];
const daily = (values: number[]) => values.map((value, i) => ({ date: `Dec ${i + 2}`, value }));
const SCORE = daily([67, 67, 73, 66, 78, 72, 76, 79, 74, 71, 71, 78, 70, 78, 76, 65, 58, 77, 67, 63, 72, 72, 62, 78, 75]);
const POSITION = daily([1.9, 2.2, 1.4, 1.5, 1.8, 2.3, 2.1, 1.6, 2.2, 1.9, 1.9, 2.6, 2.1, 1.5, 1.4, 1.9, 1.6, 1.8, 1.8, 2.3, 2, 2.3, 2.8, 1.9, 1.9]);

const HIGHLIGHTS = [
  ['Multi-Platform Tracking', 'Follow every major AI model at once and see where you do best.'],
  ['Brand Tracking', 'A CTO and a marketing manager get different answers. See how your brand comes across to each.'],
  ['Citation Intelligence', 'See which websites and sources AI models rely on when they describe you.'],
];
const FEATURES = [
  ['Platform Breakdown', 'Your mentions on each of the top AI models, by day and by week.'],
  ['Persona Simulation', 'Describe a persona, such as an enterprise buyer. We ask what they would ask and check if you are recommended.'],
  ['Competitor Analysis', 'How visible your competitors are, where they are placed and what works for them.'],
  ['Impact Source', 'Which sources shape what AI thinks of your brand, and how much each one counts.'],
  ['Brand Competition', 'Your visibility next to your competitors, on every platform. See who is ahead.'],
  ['AI Overview & Organic', "Google's AI summaries and the ordinary search rankings, in one picture."],
  ['Automated Tracking', 'Daily, weekly or monthly scans that report on sentiment and recommendations without any manual work.'],
  ['SERP Results', 'Detailed Google results: your rankings, those of your competitors, and how visible your domain is.'],
  ['Brand Sharing', 'Share a brand with your team or stakeholders and work on its visibility together.'],
];
const REASONS = [
  ['Multi-Platform AI Tracking', 'See how visible you are on Gemini, ChatGPT, Claude and Perplexity.'],
  ['Competitor Intelligence', 'Find out why AI names your competitors, and where that leaves a gap for you.'],
  ['Persona-Based Insights', 'Learn how different personas see your brand, and in which context you come up.'],
];
const FACTS = [['4+', 'Major AI platforms tracked'], ['24/7', 'Real-time monitoring and updates']];
const idOf = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, '-');

const Login = ({ size = 'sm', ...props }: { size?: 'sm' | 'lg'; variant?: string; bg?: string; color?: string }) => <Button as={RouterLink} to="/" size={size} {...props}>Login</Button>;

/** Follows boostat.ai: its order, feature names and demo numbers, in the look of the design system. */
export function SiteLanding() {
  return (
    <LandingShell
      nav={NAV}
      actions={<><Box display={{ base: 'none', sm: 'block' }} mx="-12px"><Login variant="ghost" /></Box><Start size="sm" /></>}
      footer={<Footer />}
    >
      <Wide as="section" py={{ base: 12, md: 20 }}>
        <Stack spacing={6} align="center" textAlign="center">
          <Heading as="h1" size={{ base: '2xl', md: '4xl' }} sx={{ textWrap: 'balance' }}>
            {/* The longer line goes last, and the text below is as wide, so the block doesn't narrow like a funnel. */}
            Are you visible <Box as="span" display="block">in the AI Answer Engine?</Box>
          </Heading>
          <Text fontSize="lg" color="muted-foreground" maxW="720px" sx={{ textWrap: 'balance' }}>
            Boostat is the visibility rank tracker for AI. Follow your brand across the top models, see which competitors they mention, and learn what each persona hears.
          </Text>
          <HeroActions other={2} />
        </Stack>
        <Stack spacing={4} align="center" mt={{ base: 12, md: 16 }} color="muted-foreground">
          <Text id="platforms">Follows your brand in the answers of</Text>
          <Flex as="ul" listStyleType="none" aria-labelledby="platforms" wrap="wrap" justify="center" columnGap={{ base: 8, md: 12 }} rowGap={4} maxW={{ base: '300px', sm: 'none' }}>
            {PLATFORMS.map(([logo, name]) => <HStack as="li" key={name} spacing={3} fontSize="lg"><AiLogo platform={logo} size="icon-md" /><Text as="span">{name}</Text></HStack>)}
          </Flex>
        </Stack>
        <Dashboard />
        <SimpleGrid as="ul" listStyleType="none" columns={{ base: 1, md: 3 }} spacing={{ base: 8, md: 12 }} mt={{ base: 12, md: 16 }}>
          {HIGHLIGHTS.map(([title, text]) => (
            <Stack as="li" key={title} id={idOf(title)} scrollMarginTop="88px" spacing={2}><Heading as="h2" size="lg">{title}</Heading><Text fontSize="md" color="muted-foreground">{text}</Text></Stack>
          ))}
        </SimpleGrid>
      </Wide>

      <Box borderTop="1px solid" borderColor="border">
        <Wide as="section" id="features" py={{ base: 12, md: 20 }}>
          <Stack spacing={4} align="center" textAlign="center" mb={{ base: 8, md: 12 }}>
            <Heading size={{ base: 'xl', md: '2xl' }}>What makes it different</Heading>
            <Text fontSize="md" color="muted-foreground" maxW="560px" sx={{ textWrap: 'balance' }}>SEO tools track links. Boostat tracks meaning, sentiment and context, so you know your place in the answers.</Text>
          </Stack>
          <SimpleGrid as="ul" listStyleType="none" columns={{ base: 1, sm: 2, lg: 3 }} spacing="1px" bg="border" border="1px solid" borderColor="border">
            {FEATURES.map(([title, text], i) => (
              <Stack as="li" key={title} id={idOf(title)} scrollMarginTop="88px" spacing={2} p={{ base: 4, md: 6 }} bg="background" gridColumn={{ sm: i === FEATURES.length - 1 ? 'span 2' : 'auto', lg: 'auto' }}>
                <Heading as="h3" size="md">{title}</Heading><Text color="muted-foreground">{text}</Text>
              </Stack>
            ))}
          </SimpleGrid>
        </Wide>
      </Box>

      <Box borderTop="1px solid" borderColor="border" bg="accent">
        <Wide as="section" py={{ base: 12, md: 24 }}>
          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 10, lg: 16 }}>
            <Flex direction="column" justify="space-between" gap={10}>
              <Heading size={{ base: 'xl', md: '3xl' }} sx={{ textWrap: 'balance' }}>“The most critical tool in our modern marketing stack.”</Heading>
              <SimpleGrid as="dl" columns={2} spacing={6}>
                {FACTS.map(([value, label]) => (
                  <Flex key={label} direction="column-reverse" justify="flex-end" gap={1}>
                    <Text as="dt" color="muted-foreground">{label}</Text><Text as="dd" fontFamily="serif" fontSize="4xl" lineHeight="1.1">{value}</Text>
                  </Flex>
                ))}
              </SimpleGrid>
            </Flex>
            <Stack as="ul" listStyleType="none" spacing={6}>
              {REASONS.map(([title, text]) => (
                <Stack as="li" key={title} spacing={2} borderTop="1px solid" borderColor="foreground" pt={4}><Heading as="h3" size="lg">{title}</Heading><Text fontSize="md" color="muted-foreground">{text}</Text></Stack>
              ))}
            </Stack>
          </SimpleGrid>
        </Wide>
      </Box>

      <Box bg="primary">
        <Wide as="section" py={{ base: 12, md: 24 }}>
          <Stack spacing={{ base: 6, md: 8 }} align="flex-start">
            <Heading size={{ base: '2xl', md: '4xl' }} color="primary-foreground" sx={{ textWrap: 'balance' }}>Ready to lead the AI conversation?</Heading>
            {/* As wide as one of the two columns in the section above: half, minus half of their gap. */}
            <Text fontSize="lg" color="primary-foreground" maxW={{ base: '560px', lg: 'calc(50% - 32px)' }}>Prepare for the future of search now. Track how visible you are in AI and stay ahead of your competitors.</Text>
            <Login size="lg" variant="outline" bg="background" color="foreground" />
          </Stack>
        </Wide>
      </Box>
    </LandingShell>
  );
}

function Dashboard() {
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const line = { borderColor: 'border', borderStyle: 'solid', borderWidth: 0 };
  const position = (v: number) => v.toFixed(1);
  return (
    <Box mt={{ base: 10, md: 16 }} border="1px solid" borderColor="border">
      <SimpleGrid as="dl" columns={3}>
        {TOTALS.map(([label, value], i) => (
          <Flex key={label} direction="column" justify="space-between" gap={2} p={{ base: 3, md: 6 }} {...line} borderLeftWidth={i ? '1px' : 0}>
            <Text as="dt" fontSize="xs" color="muted-foreground">{label}</Text>
            <Text as="dd" fontFamily="serif" fontSize={{ base: '2xl', md: '4xl' }} lineHeight="1.1">{value}</Text>
          </Flex>
        ))}
      </SimpleGrid>
      <Flex align="center" justify="space-between" px={{ base: 3, md: 6 }} py={3} {...line} borderTopWidth="1px">
        <Text color="muted-foreground">Dec 2 – 26, 2026</Text>
        <Segmented label="View" value={view} options={[{ value: 'chart', label: 'Chart' }, { value: 'table', label: 'Table' }]} onChange={setView} />
      </Flex>
      <SimpleGrid columns={{ base: 1, lg: 2 }} {...line} borderTopWidth="1px">
        <Box p={{ base: 3, md: 6 }} minW={0}>
          {view === 'chart' ? <LineChart title="Score" value="71" points={SCORE} ticks={PERCENT_TICKS} note="Average visibility score of the answers, out of 100." />
            : <Values title="Score" points={SCORE} format={String} />}
        </Box>
        <Box p={{ base: 3, md: 6 }} minW={0} {...line} borderLeftWidth={{ base: 0, lg: '1px' }} borderTopWidth={{ base: '1px', lg: 0 }}>
          {view === 'chart' ? <LineChart title="Average Position" value="1.9" points={POSITION} ticks={[3, 2.5, 2, 1.5, 1]} format={position} note="Your place in answers that rank brands. 1 is the top spot." />
            : <Values title="Average Position" points={POSITION} format={position} />}
        </Box>
      </SimpleGrid>
    </Box>
  );
}

/** As high as the chart it replaces. Scrolls, so it can take keyboard focus. */
function Values({ title, points, format }: { title: string; points: TrendPoint[]; format: (v: number) => string }) {
  return (
    <Box h="280px" overflowY="auto" tabIndex={0} role="region" aria-label={`${title} per day`} _focusVisible={{ boxShadow: 'outline', outline: 'none' }}>
      <Table size="sm" variant="minimal">
        <Thead position="sticky" top={0} bg="background"><Tr><Th>Date</Th><Th isNumeric>{title}</Th></Tr></Thead>
        <Tbody>{points.map((p) => <Tr key={p.date}><Td>{p.date}</Td><Td isNumeric>{format(p.value ?? 0)}</Td></Tr>)}</Tbody>
      </Table>
    </Box>
  );
}

function Footer() {
  const column = (title: string, links: string[][]) => (
    <Stack as="nav" aria-label={title} spacing={2} whiteSpace="nowrap">
      <Text fontSize="xs" color="muted-foreground">{title}</Text>
      {links.map(([label, href]) => <Link key={href} href={href} variant="plain">{label}</Link>)}
    </Stack>
  );
  return (
    <Stack spacing={{ base: 10, md: 16 }}>
      <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" gap={{ base: 10, md: 8 }}>
        <Stack spacing={4} maxW="400px">
          <Wordmark w="112px" />
          <Text color="muted-foreground" sx={{ textWrap: 'balance' }}>The visibility tracker for the AI era. See your brand the way Gemini, ChatGPT, Claude and Perplexity do.</Text>
        </Stack>
        <HStack align="flex-start" spacing={16}>
          {column('Product', NAV)}
          {column('Legal', [['Privacy Policy', 'https://boostat.ai/privacy'], ['Terms of Service', 'https://boostat.ai/terms'], ['Cookies', 'https://boostat.ai/cookies']])}
        </HStack>
      </Flex>
      <Flex justify="space-between" gap={4} wrap="wrap" fontSize="xs" color="muted-foreground"><Text>© 2026 Boostat.ai. All rights reserved.</Text><Text>Powered by <Link href="https://rolintex.com">Rolintex</Link></Text></Flex>
    </Stack>
  );
}
