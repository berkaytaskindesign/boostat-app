import { useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Button, DarkMode, Flex, Heading, LightMode, SimpleGrid, Stack, Text, useClipboard } from '@ds';
import { ButtonIcon, PageHeader, SearchField } from '../../ui';
import { SideLink } from '../../layout/SideLink';
import { NotFoundPage } from '../NotFoundPage';
import { components } from './components';
import { foundations } from './foundations';
import { patterns } from './patterns';
import type { Entry } from './types';

const GROUPS: { title: string; entries: Entry[] }[] = [
  { title: 'Foundations', entries: foundations },
  { title: 'Components', entries: components },
  { title: 'App patterns', entries: patterns },
];
const ALL = GROUPS.flatMap((g) => g.entries);

/** The design system, shown with the same components the app imports. Nothing here is a copy, so it is always up to date. */
export function DesignSystemPage() {
  const { entryId = ALL[0].id } = useParams();
  const [query, setQuery] = useState('');
  const entry = ALL.find((e) => e.id === entryId);
  if (!entry) return <NotFoundPage />;
  const term = query.trim().toLowerCase();
  const groups = GROUPS.map((g) => ({ ...g, entries: g.entries.filter((e) => `${e.title} ${e.keywords ?? ''}`.toLowerCase().includes(term)) })).filter((g) => g.entries.length);

  return (
    <Flex direction={{ base: 'column', md: 'row' }} minH="full">
      <Stack as="nav" aria-label="Design system" spacing={{ base: 3, md: 6 }} w={{ md: '220px' }} flex="none" px={4} py={{ base: 4, md: 6 }}
        borderRight={{ md: '1px solid' }} borderBottom={{ base: '1px solid', md: 'none' }} borderColor={{ base: 'border', md: 'border' }}>
        <SearchField label="Find" w="full" value={query} onChange={setQuery} />
        {groups.map((g) => (
          <Stack key={g.title} spacing={1}>
            <Text px={3} fontSize="xs" color="muted-foreground">{g.title}</Text>
            <Flex direction={{ base: 'row', md: 'column' }} gap={{ base: 1, md: '2px' }} overflowX="auto">
              {g.entries.map((e) => <SideLink key={e.id} to={`/design-system/${e.id}`} active={e.id === entry.id} size="sm">{e.title}</SideLink>)}
            </Flex>
          </Stack>
        ))}
        {groups.length ? null : <Text px={3} color="muted-foreground">Nothing found.</Text>}
      </Stack>
      <Stack key={entry.id} as="main" spacing={6} flex="1" minW={0} p={{ base: 4, md: 6 }}>
        <PageHeader title={entry.title} meta={<Text color="muted-foreground" maxW="640px">{entry.about}</Text>} />
        {entry.examples.map((x) => (
          <Stack key={x.title} as="section" spacing={3}>
            <Stack spacing={1}>
              <Heading as="h2" size="md">{x.title}</Heading>
              {x.note ? <Text color="muted-foreground" maxW="640px">{x.note}</Text> : null}
            </Stack>
            {x.live ? <Panel>{x.render()}</Panel> : (
              <SimpleGrid columns={x.wide ? 1 : { base: 1, xl: 2 }} spacing={0} border="1px solid" borderColor="border">
                <LightMode><Panel mode="light">{x.render()}</Panel></LightMode>
                <DarkMode><Panel mode="dark">{x.render()}</Panel></DarkMode>
              </SimpleGrid>
            )}
            {x.code ? <Code>{x.code}</Code> : null}
          </Stack>
        ))}
        {entry.source ? <Text fontSize="xs" color="muted-foreground">Edit the look in {entry.source}</Text> : null}
      </Stack>
    </Flex>
  );
}

/** With a mode, colours inside come from that mode, whatever the page itself is set to. */
function Panel({ mode, children }: { mode?: 'light' | 'dark'; children: ReactNode }) {
  return (
    <Box data-theme={mode} role="group" aria-label={mode ? `${mode === 'light' ? 'Light' : 'Dark'} mode` : undefined} bg="background" color="foreground" p={{ base: 4, md: 6 }} minW={0} overflowX="auto"
      border={mode ? undefined : '1px solid'} borderColor="border">
      {children}
    </Box>
  );
}

function Code({ children }: { children: string }) {
  const { hasCopied, onCopy } = useClipboard(children);
  return (
    <Flex align="flex-start" gap={3} bg="accent" pl={4} pr={2} py={2}>
      <Box as="pre" flex="1" minW={0} overflowX="auto" py="6px" fontFamily="mono" fontSize="xs" tabIndex={0}>{children}</Box>
      <Button size="sm" variant="ghost" flex="none" leftIcon={<ButtonIcon name={hasCopied ? 'Check' : 'Copy'} />} onClick={onCopy}>{hasCopied ? 'Copied' : 'Copy'}</Button>
    </Flex>
  );
}
