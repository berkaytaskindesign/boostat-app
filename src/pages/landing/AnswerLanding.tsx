import {
  Accordion, AccordionButton, AccordionIcon, AccordionItem, AccordionPanel, Box, Flex, Grid, Heading, SimpleGrid, Stack, Text,
} from '@ds';
import { PLATFORMS } from '../../data/sample';
import { Wordmark } from '../../ui/Logo';
import { AnswerCard } from './AnswerCard';
import { EXAMPLES } from './examples';
import { HeroActions, LandingShell, Start, Wide } from './parts';
import { Product } from './Product';

const NAV = [['How it works', '#how'], ['Product', '#product'], ['Questions', '#questions']];
const STEPS = [
  ['Add your brand', 'Enter its name and website, and any other names people use for it.'],
  ['Write the questions', 'Add the questions your customers ask. You can type them, import a file, or let Boostat suggest some.'],
  ['Read the answers', 'Boostat asks every AI platform and shows who gets named, in what order and in what tone.'],
];
const QUESTIONS = [
  ['Which AI platforms does Boostat ask?', `${PLATFORMS.slice(0, -1).join(', ')} and ${PLATFORMS.at(-1)}. You can look at all of them together or one at a time.`],
  ['What does a scan cost?', 'One credit scans one prompt once. A prompt that runs every week uses about 4 credits a month.'],
  ['Can scans run by themselves?', 'Yes. Set a prompt to run daily, weekly or monthly. Scheduled scans pause when your credits run out.'],
  ['Can I compare brands?', 'Yes. Put two of your brands side by side to see which one AI names more often, and higher up.'],
];

/** Opens with one question and its answers. The product is then shown step by step while you scroll. The brand and its numbers are sample data. */
export function AnswerLanding() {
  return (
    <LandingShell nav={NAV} actions={<Start size="sm" />} footer={<Wordmark w="96px" />}>
      <Wide as="section" py={{ base: 12, md: 24 }}>
        <Grid templateColumns={{ base: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) minmax(0, 1fr)' }} gap={{ base: 12, lg: 16 }} alignItems="center">
          <Stack spacing={6} align="flex-start">
            <Heading as="h1" size={{ base: '2xl', md: '4xl' }} sx={{ textWrap: 'balance' }}>Know what AI says about your brand</Heading>
            <Text fontSize="lg" color="muted-foreground" maxW="480px">
              People ask AI what to buy and who to trust. Boostat asks the same questions and shows you when your brand is named, and who is named instead.
            </Text>
            <HeroActions other={1} />
          </Stack>
          <AnswerCard question={EXAMPLES[0]} />
        </Grid>
      </Wide>

      <Box borderTop="1px solid" borderColor="border">
        <Wide as="section" id="how" py={{ base: 12, md: 20 }}>
          <Heading size={{ base: 'xl', md: '2xl' }} mb={{ base: 8, md: 12 }}>How it works</Heading>
          <SimpleGrid as="ol" listStyleType="none" columns={{ base: 1, md: 3 }} spacing={{ base: 8, md: 12 }}>
            {STEPS.map(([title, text], i) => (
              <Stack as="li" key={title} spacing={3} borderTop="1px solid" borderColor="foreground" pt={4}>
                <Text fontFamily="serif" fontSize="xl" color="muted-foreground" aria-hidden>{i + 1}</Text>
                <Heading as="h3" size="lg">{title}</Heading>
                <Text fontSize="md" color="muted-foreground">{text}</Text>
              </Stack>
            ))}
          </SimpleGrid>
        </Wide>
      </Box>

      <Product />

      <Box borderTop="1px solid" borderColor="border">
        <Wide as="section" id="questions" py={{ base: 12, md: 20 }}>
          {/* The same columns as the product section, so the questions line up with its views. */}
          <Grid templateColumns={{ base: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(0, 3fr)' }} gap={{ base: 6, lg: 16 }}>
            <Heading size={{ base: 'xl', md: '2xl' }}>Questions</Heading>
            <Accordion allowToggle>
              {QUESTIONS.map(([question, answer]) => (
                <AccordionItem key={question}>
                  <Heading as="h3" size="sm"><AccordionButton fontSize="md">{question}<AccordionIcon /></AccordionButton></Heading>
                  <AccordionPanel fontSize="md" color="muted-foreground" maxW="640px">{answer}</AccordionPanel>
                </AccordionItem>
              ))}
            </Accordion>
          </Grid>
        </Wide>
      </Box>

      <Box borderTop="1px solid" borderColor="border" bg="accent">
        <Wide as="section" py={{ base: 12, md: 20 }}>
          <Flex direction={{ base: 'column', md: 'row' }} align={{ base: 'flex-start', md: 'center' }} justify="space-between" gap={6}>
            <Heading size={{ base: 'xl', md: '3xl' }} maxW="640px" sx={{ textWrap: 'balance' }}>Ask AI about your brand before your customers do</Heading>
            <Start />
          </Flex>
        </Wide>
      </Box>
    </LandingShell>
  );
}
