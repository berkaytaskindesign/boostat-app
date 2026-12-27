import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Box, Button, Container, Flex, HStack, Link, SkipNavContent, SkipNavLink, useColorMode, Wrap, WrapItem } from '@ds';
import { useEffect, useRef, type ReactNode } from 'react';
import { IconTip } from '../../ui';
import { Wordmark } from '../../ui/Logo';

/** The width every part of a landing page shares. */
export const Wide = ({ children, ...props }: { children: ReactNode; id?: string; as?: 'header' | 'section' | 'footer'; py?: object | number }) => (
  <Container maxW="1200px" px={{ base: 4, md: 8 }} scrollMarginTop="64px" {...props}>{children}</Container>
);

/** Skip link, sticky header with links to sections of the page, and the page itself. `actions` sits at the far right. */
export function LandingShell({ nav, actions, footer, children }: { nav: string[][]; actions: ReactNode; footer: ReactNode; children: ReactNode }) {
  const { colorMode, toggleColorMode } = useColorMode();
  return (
    <Box>
      <SkipNavLink>Skip to content</SkipNavLink>
      <Box position="sticky" top={0} zIndex="sticky" bg="background" borderBottom="1px solid" borderColor="border">
        <Wide as="header">
          <Flex h="64px" align="center" justify="space-between" gap={{ base: 3, md: 6 }}>
            <Link href="#top" variant="plain" aria-label="Boostat, top of page" display="block"><Wordmark w={{ base: '104px', md: '112px' }} /></Link>
            <HStack spacing={{ base: 4, lg: 8 }}>
              <HStack as="nav" aria-label="On this page" spacing={{ base: 4, lg: 8 }} whiteSpace="nowrap" display={{ base: 'none', md: 'flex' }}>
                {nav.map(([label, href]) => <Link key={href} href={href} variant="plain">{label}</Link>)}
              </HStack>
              {/* The negative margins take away the empty space inside the quiet buttons, so every gap looks the same. */}
              <HStack spacing={{ base: 4, lg: 8 }}>
                <IconTip label={colorMode === 'dark' ? 'Use light mode' : 'Use dark mode'} icon={colorMode === 'dark' ? 'Light' : 'Asleep'} size="sm" variant="ghost" mx="-8px" onClick={toggleColorMode} />
                {actions}
              </HStack>
            </HStack>
          </Flex>
        </Wide>
      </Box>
      <SkipNavContent />
      <Box as="main" id="top" scrollMarginTop="64px">{children}</Box>
      <Box borderTop="1px solid" borderColor="border"><Wide as="footer" py={{ base: 12, md: 16 }}>{footer}</Wide></Box>
    </Box>
  );
}

/** Opens the product. */
export const Start = ({ size = 'lg' }: { size?: 'sm' | 'lg' }) => <Button as={RouterLink} to="/" size={size}>Start tracking</Button>;

/** The main button opens the product, the second one the other version of this page. */
export function HeroActions({ other }: { other: 1 | 2 }) {
  // The button is replaced along with the page, so the new one takes over keyboard focus.
  const switched = (useLocation().state as { switched?: boolean } | null)?.switched;
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (switched) button.current?.focus({ preventScroll: true }); }, [switched]);
  return (
    <Wrap spacing={3} justify={other === 2 ? 'center' : 'flex-start'}>
      <WrapItem><Start /></WrapItem>
      <WrapItem><Button as={RouterLink} to={other === 2 ? '/landing?version=2' : '/landing'} state={{ switched: true }} aria-label={`Switch to version ${other}`} ref={button} size="lg" variant="outline">Switch</Button></WrapItem>
    </Wrap>
  );
}
