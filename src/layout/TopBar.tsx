import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation, useMatch } from 'react-router-dom';
import {
  Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Divider, Flex, HStack, Icon, Icons, Kbd, Popover, PopoverBody, PopoverContent,
  PopoverFooter, PopoverTrigger, Portal, Spacer, Stack, Text, Tooltip, VisuallyHidden, type IconName,
} from '@ds';
import type { ReactNode } from 'react';
import { Profile } from '../dialogs/Profile';
import { SearchDialog } from '../dialogs/SearchDialog';
import { useBrand, useStore } from '../state/store';
import { ButtonIcon } from '../ui';
import { PhoneNav } from './PhoneNav';

const PAGE_NAMES: Record<string, string> = { prompts: 'Prompts', competitors: 'Competitors', analysis: 'Analysis', triggers: 'Triggers' };

/** Top-level pages show their name. One level down there is a parent to go back to. */
function useCrumbs(): { label: string; to?: string }[] {
  const { pathname } = useLocation();
  const brandPage = useMatch('/brands/:brandId/:page');
  const promptPage = useMatch('/brands/:brandId/prompts/:promptId');
  const { prompts } = useBrand(promptPage?.params.brandId ?? '');
  if (promptPage) {
    const { brandId, promptId } = promptPage.params;
    return [{ label: 'Prompts', to: `/brands/${brandId}/prompts` }, { label: prompts.find((p) => p.id === promptId)?.text ?? 'Prompt' }];
  }
  if (brandPage) return [{ label: PAGE_NAMES[brandPage.params.page ?? ''] ?? 'Not found' }];
  if (pathname === '/compare') return [{ label: 'All brands', to: '/' }, { label: 'Brand Comparison' }];
  if (pathname.startsWith('/design-system')) return [{ label: 'Design system' }];
  if (pathname === '/library') return [{ label: 'Library' }];
  return [{ label: pathname === '/' ? 'All brands' : 'Not found' }];
}

function BarPopover({ label, text, icon, children }: { label: string; text: string; icon: IconName; children: ReactNode }) {
  return (
    <Popover placement="bottom-end" isLazy>
      {/* The tooltip needs its own box: popover and tooltip cannot share one trigger. */}
      <Tooltip label={label}>
        <Box>
          <PopoverTrigger>
            <Button size="sm" variant="outline" aria-label={`${label}: ${text}`} leftIcon={<ButtonIcon name={icon} />}>{text}</Button>
          </PopoverTrigger>
        </Box>
      </Tooltip>
      <Portal>{children}</Portal>
    </Popover>
  );
}

export function TopBar() {
  const crumbs = useCrumbs();
  const { pathname } = useLocation();
  const { credits, notifications, unread, markAllRead, clearNotifications } = useStore();
  const [searching, setSearching] = useState(false);
  const inDesignSystem = pathname.startsWith('/design-system');
  // The design system has no rail, so the arrow is its way out.
  const back = inDesignSystem ? { label: 'Back to Boostat', to: '/' } : crumbs.length > 1 ? { label: `Back to ${crumbs[0].label}`, to: crumbs[0].to } : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setSearching(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Flex as="header" h="56px" flex="none" align="center" gap={{ base: 2, md: 3 }} px={{ base: 3, md: 6 }} borderBottom="1px solid" borderColor="border">
      {inDesignSystem ? null : <PhoneNav />}
      {back ? (
        <>
          <Tooltip label={back.label}>
            <Button as={RouterLink} to={back.to} aria-label={back.label} size="sm" variant="outline" px={0} ml={{ md: -2 }}>
              <ButtonIcon name="ArrowLeft" />
            </Button>
          </Tooltip>
          <Divider orientation="vertical" h="24px" display={{ base: 'none', md: 'block' }} />
        </>
      ) : null}
      <Breadcrumb display={{ base: 'none', sm: 'block' }} minW={0} overflow="hidden" listProps={{ display: 'flex', flexWrap: 'nowrap' }}>
        {crumbs.map((c, i) => (
          <BreadcrumbItem key={c.label} isCurrentPage={i === crumbs.length - 1} minW={0}>
            {c.to ? <BreadcrumbLink as={RouterLink} to={c.to} whiteSpace="nowrap">{c.label}</BreadcrumbLink>
              : <BreadcrumbLink noOfLines={1} wordBreak="break-all">{c.label}</BreadcrumbLink>}
          </BreadcrumbItem>
        ))}
      </Breadcrumb>
      <Spacer />
      <Button size="sm" variant="outline" flex="none" w={{ md: '200px', lg: '280px' }} pr={{ md: '3px' }} justifyContent="flex-start" color="muted-foreground" onClick={() => setSearching(true)} aria-label="Search">
        <ButtonIcon name="Search" />
        <Flex display={{ base: 'none', md: 'flex' }} flex="1" align="center" justify="space-between" pl={2}><span>Search</span><Kbd>⌘K</Kbd></Flex>
      </Button>
      <BarPopover label="Scan credits" text={String(credits)} icon="Currency">
        <PopoverContent aria-label="Scan credits">
          <PopoverBody>
            <Flex justify="space-between" align="baseline" mb={2} fontFamily="serif"><Text fontSize="xl">Scan credits</Text><Text fontSize="xl">{credits} left</Text></Flex>
            <Text color="muted-foreground">
              A credit pays for one scan of one prompt on every AI platform. A new prompt uses 1, each scan uses 1, and a trigger uses 1 each time it runs. Scans that fail are refunded.
            </Text>
          </PopoverBody>
          <PopoverFooter fontSize="xs" color="muted-foreground">Need more? Email support@boostat.ai</PopoverFooter>
        </PopoverContent>
      </BarPopover>
      <BarPopover label="Notifications" text={String(unread)} icon="Notification">
        <PopoverContent aria-label="Notifications" w="360px" maxW="calc(100vw - 24px)">
          <Flex align="center" justify="space-between" px={4} py={3} borderBottom="1px solid" borderColor="border">
            <Text fontFamily="serif" fontSize="xl">Notifications</Text>
            <HStack spacing={3}>
              <Button size="xs" variant="link" minH="24px" onClick={markAllRead} isDisabled={!unread}>Mark all read</Button>
              <Button size="xs" variant="link" minH="24px" onClick={clearNotifications} isDisabled={!notifications.length}>Clear all</Button>
            </HStack>
          </Flex>
          {notifications.map((n) => (
            <Flex key={n.id} gap={3} px={4} py={3} borderBottom="1px solid" borderColor="border" bg={n.unread ? 'accent' : undefined} _last={{ borderBottom: 0 }}>
              <Icon as={n.ok ? Icons.Check : Icons.Close} boxSize="icon-sm" mt="2px" aria-label={n.ok ? 'Succeeded' : 'Failed'} />
              <Stack spacing={1} flex="1"><Text>{n.title}</Text><Text fontSize="xs" color="muted-foreground">{n.detail}</Text></Stack>
              {n.unread ? <Box boxSize="8px" mt="6px" flex="none" borderRadius="full" bg="foreground"><VisuallyHidden>Unread</VisuallyHidden></Box> : null}
            </Flex>
          ))}
          {notifications.length ? null : <Text px={4} py={8} textAlign="center" color="muted-foreground">You're all caught up.</Text>}
        </PopoverContent>
      </BarPopover>
      <Profile />
      {searching ? <SearchDialog onClose={() => setSearching(false)} /> : null}
    </Flex>
  );
}
