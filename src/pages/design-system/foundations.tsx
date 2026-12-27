import { useState } from 'react';
import { Box, Heading, HStack, Icon, Icons, SimpleGrid, Stack, Text, theme, useColorMode } from '@ds';
import { SearchField } from '../../ui';
import { LogoSymbol, Wordmark } from '../../ui/Logo';
import type { Entry } from './types';

type ModeToken = { default: string; _dark: string };
const COLORS = theme.semanticTokens.colors as Record<string, ModeToken>;

/** What each colour is for. A token without a note is still listed, so a new one can't be missed. */
const USE: Record<string, string> = {
  background: 'Page', foreground: 'Main text and icons', 'muted-foreground': 'Labels, notes, empty values', card: 'Filled cards', floating: 'Dialogs, menus, messages', sheet: 'Side panels',
  accent: 'Hover, selected rows, labels', muted: 'Pressed, input add-ons', primary: 'Main button', 'primary-foreground': 'Text on the main button', secondary: 'Secondary button', border: 'Lines, cards, outline buttons, search boxes',
  'control-border': 'Outline of form fields and checkboxes', 'control-off': 'Switch that is off', 'control-checked': 'Ticked checkbox', track: 'Empty part of a progress bar', segment: 'Selected option in a switcher',
  destructive: 'Delete button', 'destructive-text': 'Error text and outlines', ring: 'Focus ring',
  'chart-positive': 'Good part of a chart', 'chart-neutral': 'Neutral part of a chart', 'chart-negative': 'Bad part of a chart', 'chart-1': 'Strongest part, your brand', 'chart-2': 'Middle part, lines', 'chart-3': 'Weakest part, competitors', 'chart-tint': 'Under a line',
};

function Colors() {
  const { colorMode } = useColorMode();
  return (
    <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
      {Object.entries(COLORS).filter(([name]) => !name.startsWith('chakra-')).map(([name, token]) => (
        <HStack key={name} spacing={3} align="center">
          <Box bg={name} border="1px solid" borderColor="border" boxSize="40px" flex="none" />
          <Stack spacing={0} minW={0}>
            <Text>{name}</Text>
            {USE[name] ? <Text fontSize="xs">{USE[name]}</Text> : null}
            <Text fontSize="xs" color="muted-foreground">{colorMode === 'dark' ? token._dark : token.default}</Text>
          </Stack>
        </HStack>
      ))}
    </SimpleGrid>
  );
}

function IconList() {
  const [query, setQuery] = useState('');
  const names = Object.entries(Icons).filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Stack spacing={6}>
      <SearchField label="Search icons" value={query} onChange={setQuery} />
      <SimpleGrid minChildWidth="132px" spacing={4}>
        {names.map(([name, icon]) => <Stack key={name} align="center" spacing={2} py={2}><Icon as={icon} boxSize="icon-md" aria-hidden /><Text fontSize="xs" color="muted-foreground">{name}</Text></Stack>)}
      </SimpleGrid>
      {names.length ? null : <Text color="muted-foreground">No icon with that name.</Text>}
    </Stack>
  );
}

const SPACING = [
  { size: 8, use: 'Between buttons, and between an icon and its text' },
  { size: 12, use: 'Between the controls, the table and its note' },
  { size: 16, use: 'Inside cards and table cells' },
  { size: 24, use: 'Between sections, and around the page' },
];

export const foundations: Entry[] = [
  {
    id: 'colours', title: 'Colours', keywords: 'colors tokens dark light',
    about: 'Every colour has a name and a value per mode. Use the name in code, never the value.',
    source: 'src/design-system/theme/foundations/semanticTokens.ts',
    examples: [{ title: 'All colours', render: () => <Colors />, code: '<Text color="muted-foreground">Last scan Dec 10</Text>' }],
  },
  {
    id: 'type', title: 'Type', keywords: 'typography font heading text',
    about: 'Hedvig Letters Serif for titles and big numbers, Hedvig Letters Sans for everything else. There is one weight, so use size and colour for emphasis.',
    source: 'src/design-system/theme/components/heading.ts',
    examples: [
      {
        title: 'Headings',
        render: () => <Stack spacing={4}><Heading as="p" size="lg">Page title</Heading><Heading as="p" size="md">Section title</Heading><Heading as="p" size="sm">Small title inside a panel</Heading></Stack>,
        code: '<Heading as="h2" size="md">Section title</Heading>',
      },
      {
        title: 'Text',
        render: () => <Stack spacing={3}><Text fontSize="md">16px for the brand name in the side menu</Text><Text>14px for body text, tables, fields and buttons</Text><Text fontSize="xs">12px for table headers and labels</Text><Text fontSize="xs" color="muted-foreground">12px muted for notes</Text></Stack>,
      },
    ],
  },
  {
    id: 'icons', title: 'Icons', keywords: 'carbon svg',
    about: 'IBM Carbon icons, 16px in buttons and tables. Give an icon a word next to it, or a label that shows on hover.',
    source: 'src/design-system/icons/index.tsx',
    examples: [{ title: 'All icons', live: true, render: () => <IconList />, code: '<Icon as={Icons.TrashCan} boxSize="icon-sm" aria-hidden />' }],
  },
  {
    id: 'spacing', title: 'Spacing', keywords: 'layout gap margin',
    about: 'Four distances cover almost every screen. Corners are always square, except on switches, radios and avatars.',
    examples: [{
      title: 'Distances',
      render: () => <Stack spacing={4}>{SPACING.map((s) => <HStack key={s.size} spacing={4}><Box w="24px" flex="none"><Box boxSize={`${s.size}px`} bg="foreground" /></Box><Text w="40px" flex="none">{s.size}px</Text><Text color="muted-foreground">{s.use}</Text></HStack>)}</Stack>,
      code: '<Stack spacing={6}>  // 6 = 24px, 4 = 16px, 3 = 12px, 2 = 8px',
    }],
  },
  {
    id: 'logo', title: 'Logo', keywords: 'wordmark symbol brand favicon',
    about: 'The app uses the symbol, in the left rail. The full logo is for pages about Boostat, such as the landing pages.',
    source: 'src/ui/Logo.tsx',
    examples: [
      { title: 'Full logo', note: '112px wide in the header of a landing page. Never narrower than 64px.', render: () => <Stack spacing={6}><Wordmark w="240px" /><Wordmark w="112px" /><Wordmark w="64px" /></Stack>, code: '<Wordmark w="112px" />' },
      { title: 'Symbol', note: '28px wide in the rail.', render: () => <HStack spacing={6}><LogoSymbol /><LogoSymbol w="56px" /></HStack>, code: '<LogoSymbol />' },
    ],
  },
];
