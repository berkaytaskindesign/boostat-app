import { useEffect } from 'react';
import { Outlet, useLocation, useOutletContext, useParams } from 'react-router-dom';
import { Flex, Stack, Text } from '@ds';
import type { Brand } from '../data/types';
import { NotFoundPage } from '../pages/NotFoundPage';
import { brandSubtitle, useBrand, useStore } from '../state/store';
import { SideLink } from './SideLink';

export type BrandContext = Omit<ReturnType<typeof useBrand>, 'brand'> & { brand: Brand };

/** The open brand, for pages inside BrandLayout. */
export const useOpenBrand = () => useOutletContext<BrandContext>();

export function BrandLayout() {
  const { brandId = '' } = useParams();
  const { touchBrand } = useStore();
  const { pathname } = useLocation();
  const { brand, ...rest } = useBrand(brandId);
  useEffect(() => touchBrand(brandId), [brandId, touchBrand]);
  if (!brand) return <NotFoundPage />;

  const pages = ['Prompts', 'Competitors', 'Analysis', ...(brand.sharedBy ? [] : ['Triggers'])];
  return (
    <Flex direction={{ base: 'column', md: 'row' }} minH="full">
      <Flex as="nav" aria-label="Pages" direction="column" gap={4} w={{ md: '220px' }} flex="none" px={4} py={{ base: 4, md: 6 }}
        borderRight={{ md: '1px solid' }} borderBottom={{ base: '1px solid', md: 'none' }} borderColor={{ base: 'border', md: 'border' }}>
        <Stack spacing={1} px={{ base: 0, md: 3 }}><Text fontSize="md" lineHeight="20px">{brand.name}</Text><Text fontSize="xs" color="muted-foreground">{brandSubtitle(brand)}</Text></Stack>
        <Flex direction={{ base: 'row', md: 'column' }} gap={{ base: 1, md: '2px' }} overflowX="auto">
          {pages.map((p) => {
            const to = `/brands/${brandId}/${p.toLowerCase()}`;
            const active = pathname.startsWith(to);
            return (
              <SideLink key={p} to={to} active={active}>{p}</SideLink>
            );
          })}
        </Flex>
      </Flex>
      {/* Keyed, so selections and filters never carry over to another brand. */}
      <Stack key={brandId} as="main" spacing={6} flex="1" minW={0} p={{ base: 4, md: 6 }}>
        <Outlet context={{ brand, ...rest } satisfies BrandContext} />
      </Stack>
    </Flex>
  );
}
