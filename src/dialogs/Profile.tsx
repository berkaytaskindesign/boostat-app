import { useRef, useState, type RefObject } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Avatar, Box, Button, Flex, FormControl, FormLabel, HStack, IconButton, Input, Popover, PopoverContent, PopoverTrigger, Portal, Stack, Text, Tooltip, useColorMode,
} from '@ds';
import { ACCOUNT } from '../data/sample';
import { plural, useStore } from '../state/store';
import { ButtonIcon, ConfirmDialog, FieldError, Segmented } from '../ui';

/** The Profile button in the top bar and its dropdown. Deleting the account is explained in its own dialog. */
export function Profile() {
  const { notify } = useStore();
  const { colorMode, setColorMode } = useColorMode();
  const [deleting, setDeleting] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const row = { size: 'sm', variant: 'ghost', w: 'full', justifyContent: 'flex-start', px: 4, minH: '40px' } as const;
  return (
    <>
      <Popover placement="bottom-end" isLazy>
        {({ onClose }) => (
          <>
            {/* The tooltip needs its own box: popover and tooltip cannot share one trigger. */}
            <Tooltip label="Profile">
              <Box><PopoverTrigger><IconButton ref={button} size="sm" variant="outline" aria-label="Profile" icon={<ButtonIcon name="AccountCircle" />} /></PopoverTrigger></Box>
            </Tooltip>
            <Portal>
              <PopoverContent aria-label="Profile" w="340px" maxW="calc(100vw - 24px)">
                <HStack spacing={3} p={4}>
                  <Avatar name={ACCOUNT.name} size="md" />
                  <Stack spacing={0} minW={0}><Text>{ACCOUNT.name}</Text><Text color="muted-foreground" noOfLines={1}>{ACCOUNT.email}</Text></Stack>
                </HStack>
                <Flex align="center" justify="space-between" px={4} py={3} borderY="1px solid" borderColor="border">
                  <Text>Appearance</Text>
                  <Segmented label="Appearance" value={colorMode} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} onChange={setColorMode} />
                </Flex>
                <Box py={1}>
                  <Button {...row} onClick={() => { onClose(); notify('Logged out (sample only)'); }}>Log out</Button>
                  <Button {...row} onClick={() => { onClose(); setDeleting(true); }}>Delete account…</Button>
                  <Button {...row} as={RouterLink} to="/design-system" onClick={onClose}>Design system</Button>
                  <Button {...row} as={RouterLink} to="/landing" onClick={onClose}>Landing page</Button>
                </Box>
              </PopoverContent>
            </Portal>
          </>
        )}
      </Popover>
      {deleting ? <DeleteAccountDialog returnFocus={button} onClose={() => setDeleting(false)} /> : null}
    </>
  );
}

function DeleteAccountDialog({ returnFocus, onClose }: { returnFocus: RefObject<HTMLButtonElement | null>; onClose: () => void }) {
  const { brands, notify } = useStore();
  const [typed, setTyped] = useState('');
  const [tried, setTried] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const matches = typed.trim().toLowerCase() === ACCOUNT.email.toLowerCase();
  const confirm = () => {
    if (!matches) {
      setTried(true);
      field.current?.focus();
      return false;
    }
    notify('Account deletion confirmed (sample only, nothing was deleted)');
  };
  const own = brands.filter((b) => !b.sharedBy).length;
  return (
    <ConfirmDialog title="Delete account?" cta="Delete account" onConfirm={confirm} returnFocus={returnFocus} onClose={onClose}>
      <Stack spacing={4}>
        <Text>
          This deletes your account with your {plural(own, 'brand')} and their prompts, scan results, triggers and exports. Brands shared with you stay with their owners. It can't be undone.
        </Text>
        <FormControl isRequired isInvalid={tried && !matches}>
          <FormLabel>Type {ACCOUNT.email} to confirm</FormLabel>
          <Input ref={field} size="sm" value={typed} placeholder={ACCOUNT.email} onChange={(e) => setTyped(e.target.value)} />
          <FieldError>{typed.trim() ? "This doesn't match your email address." : 'Enter your email address to confirm.'}</FieldError>
        </FormControl>
      </Stack>
    </ConfirmDialog>
  );
}
