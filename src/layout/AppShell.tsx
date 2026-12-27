import { Link as RouterLink, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Box, Button, Center, Flex, Icon, Icons, SkipNavContent, SkipNavLink, Tooltip, VStack, type IconName } from '@ds';
import { useLayoutEffect, type ReactNode } from 'react';
import { initials, useStore } from '../state/store';
import { LogoSymbol } from '../ui/Logo';
import { TopBar } from './TopBar';

/** 36px square rail button. Only starred brands show here, as initials. */
function RailLink({ to, label, active, children }: { to: string; label: string; active: boolean; children: ReactNode }) {
  return (
    <Tooltip label={label} placement="right">
      <Button as={NavLink} to={to} aria-label={label} aria-current={active ? 'page' : undefined} variant="outline" w="36px" px={0} fontSize="xs"
        bg={active ? 'accent' : undefined} borderColor={active ? 'foreground' : undefined}>
        {children}
      </Button>
    </Tooltip>
  );
}
const RailIcon = ({ name }: { name: IconName }) => <Icon as={Icons[name]} boxSize="icon-sm" aria-hidden />;

export function AppShell() {
  const { brands, starred } = useStore();
  const { pathname } = useLocation();
  // The design system is about the app itself, so it has no brands or Library around it.
  const inApp = !pathname.startsWith('/design-system');
  // The app scrolls inside its own panel. A tooltip near the edge can stick out for a moment while it opens;
  // without this, the browser would show scrollbars around the whole page and everything would jump.
  useLayoutEffect(() => {
    const { style } = document.documentElement;
    style.overflow = 'hidden';
    return () => { style.overflow = ''; };
  }, []);
  return (
    <Flex h="100dvh" overflow="hidden">
      <SkipNavLink>Skip to content</SkipNavLink>
      {inApp ? (
        <Flex as="nav" aria-label="Brands" direction="column" display={{ base: 'none', md: 'flex' }} w="64px" flex="none" borderRight="1px solid" borderColor="border">
          <Center as={RouterLink} to="/" aria-label="Boostat, all brands" h="56px" flex="none" borderBottom="1px solid" borderColor="border"
            _focusVisible={{ boxShadow: 'outline', outline: 'none' }}>
            <LogoSymbol />
          </Center>
          <VStack spacing={2} pt={6} flex="1" minH={0} overflowY="auto">
            <RailLink to="/" label="All brands" active={pathname === '/' || pathname === '/compare'}><RailIcon name="Grid" /></RailLink>
            {starred.map((id) => {
              const brand = brands.find((b) => b.id === id);
              return brand ? (
                <RailLink key={id} to={`/brands/${id}/prompts`} label={brand.name} active={pathname.startsWith(`/brands/${id}/`)}>{initials(brand.name)}</RailLink>
              ) : null;
            })}
          </VStack>
          <Center py={6}><RailLink to="/library" label="Library" active={pathname === '/library'}><RailIcon name="Folder" /></RailLink></Center>
        </Flex>
      ) : null}
      <Flex direction="column" flex="1" minW={0}>
        <TopBar />
        <SkipNavContent />
        <Box flex="1" minH={0} overflowY="auto"><Outlet /></Box>
      </Flex>
    </Flex>
  );
}
