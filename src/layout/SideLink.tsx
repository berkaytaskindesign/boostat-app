import { NavLink } from 'react-router-dom';
import { Button, type ButtonProps } from '@ds';

/** Link in a side menu. The current page gets a bar as well as a tint: on the left, or below when the menu is a row on a phone. */
export function SideLink({ to, active, children, ...props }: ButtonProps & { to: string; active: boolean }) {
  return (
    <Button as={NavLink} to={to} variant="ghost" justifyContent="flex-start" flex="none" px={3} position="relative" color={active ? 'foreground' : 'muted-foreground'} bg={active ? 'accent' : undefined}
      _before={active ? { content: '""', position: 'absolute', bg: 'foreground', left: 0, bottom: 0, w: { base: 'full', md: '1px' }, h: { base: '1px', md: 'full' } } : undefined} {...props}>
      {children}
    </Button>
  );
}
