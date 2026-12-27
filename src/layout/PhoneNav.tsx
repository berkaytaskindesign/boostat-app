import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Box, IconButton, Menu, MenuButton, MenuDivider, MenuItem, MenuList, Portal } from '@ds';
import { useStore } from '../state/store';
import { ButtonIcon } from '../ui';

/** On a phone the brand rail lives in this menu, so pages get the full width. */
export function PhoneNav() {
  const { brands, starred } = useStore();
  const { pathname } = useLocation();
  const item = (to: string, label: string, active: boolean) => (
    <MenuItem key={to} as={RouterLink} to={to} aria-current={active ? 'page' : undefined} minH="44px" icon={<Box visibility={active ? 'visible' : 'hidden'}><ButtonIcon name="Check" /></Box>}>{label}</MenuItem>
  );
  return (
    <Menu isLazy>
      <MenuButton as={IconButton} display={{ base: 'inline-flex', md: 'none' }} flex="none" size="sm" variant="outline" aria-label="Brands and Library" icon={<ButtonIcon name="Menu" />} />
      <Portal>
        <MenuList>
          {item('/', 'All brands', pathname === '/' || pathname === '/compare')}
          {starred.map((id) => {
            const brand = brands.find((b) => b.id === id);
            return brand ? item(`/brands/${id}/prompts`, brand.name, pathname.startsWith(`/brands/${id}/`)) : null;
          })}
          <MenuDivider />
          {item('/library', 'Library', pathname === '/library')}
        </MenuList>
      </Portal>
    </Menu>
  );
}
