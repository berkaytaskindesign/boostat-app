import type { ReactNode } from 'react';
import { Box, Flex, HStack, Stack, Tag, Text, visuallyHiddenStyle, type BoxProps } from '@ds';
import { PLATFORMS } from '../../data/sample';
import { AiLogo } from '../../ui/AiLogo';
import { partsOf, placeName, placesOf, YOU, type Example } from './examples';

/** The AI platforms that get the question. The logos are information, not controls. */
export const Platforms = () => (
  <HStack as="ul" listStyleType="none" aria-label="AI platforms Boostat asks" spacing={{ base: 4, md: 5 }}>
    {PLATFORMS.map((p) => (
      <HStack as="li" key={p} spacing={1.5}>
        <AiLogo platform={p} />
        {/* On a narrow phone only the logos fit; the names stay for screen readers. */}
        <Text as="span" sx={{ '@media (max-width: 379px)': visuallyHiddenStyle }}>{p}</Text>
      </HStack>
    ))}
  </HStack>
);

/** One question, an example answer with the brand marked, and what Boostat notes down about it. */
export function Answer({ question }: { question: Example }) {
  const { text, tone } = question.answers[0];
  const place = placesOf(question)[0];
  const ahead = place ? place - 1 : partsOf(text).filter((p) => p.brand).length;
  return (
    <Box>
      <Stack spacing={1} p={{ base: 4, md: 6 }} bg="accent">
        <Text fontSize="xs" color="muted-foreground">Someone asks</Text>
        <Text fontFamily="serif" fontSize="xl">{question.question}</Text>
      </Stack>
      <Box aria-live="polite" borderTop="1px solid" borderColor="border">
        <Stack spacing={3} p={{ base: 4, md: 6 }} minH={{ base: '172px', sm: '140px' }} fontSize="md">
          <Text fontSize="xs" color="muted-foreground">AI answers</Text>
          <Text>
            {partsOf(text).map((p, i) => (p.brand && p.value === YOU
              ? <Box as="mark" key={i} bg="chart-tint" color="foreground" px={1} boxShadow="inset 0 -2px 0 var(--chakra-colors-chart-1)">{p.value}</Box>
              : p.value))}
          </Text>
          <Flex gap={2} wrap="wrap" pt={1}>
            <Tag>{placeName(place)}</Tag>
            {place ? <Tag>{tone}</Tag> : null}
            <Tag>{ahead ? `${ahead} competitor${ahead > 1 ? 's' : ''} ${place ? 'ahead' : 'named'}` : 'No one ahead'}</Tag>
          </Flex>
        </Stack>
      </Box>
    </Box>
  );
}

/** The frame around every product view: one line that says what you see, then the view itself. */
export const Frame = ({ caption, children, ...props }: { caption: ReactNode; children: ReactNode } & BoxProps) => (
  <Flex direction="column" border="1px solid" borderColor="border" bg="background" minW={0} {...props}>
    <Box px={{ base: 4, md: 6 }} py={3} borderBottom="1px solid" borderColor="border" fontSize="xs" color="muted-foreground">{caption}</Box>
    {children}
  </Flex>
);

export const AnswerCard = ({ question }: { question: Example }) => <Frame caption={<Platforms />}><Answer question={question} /></Frame>;
