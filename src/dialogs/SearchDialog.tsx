import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Modal, ModalBody, ModalContent, ModalOverlay, Stack, Text } from '@ds';
import { useStore } from '../state/store';

/** ⌘K: jump to a page, a brand or a prompt. Enter opens the first match. */
export function SearchDialog({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const { brands, prompts } = useStore();
  const navigate = useNavigate();
  const q = query.trim().toLowerCase();

  const items = [
    ...[['All brands', '/'], ['Brand Comparison', '/compare'], ['Library', '/library']].map(([label, to]) => ({ label, to, kind: 'Page' })),
    ...brands.map((b) => ({ label: b.name, to: `/brands/${b.id}/prompts`, kind: 'Brand' })),
    ...(q ? brands.flatMap((b) => (prompts[b.id] ?? []).map((p) => ({ label: p.text, to: `/brands/${b.id}/prompts/${p.id}`, kind: b.name }))) : []),
  ].filter((i) => i.label.toLowerCase().includes(q)).slice(0, 12);

  const open = (to: string) => { navigate(to); onClose(); };
  return (
    <Modal isOpen onClose={onClose} size="sm" scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent aria-label="Search">
        <ModalBody py={4}>
          <form onSubmit={(e) => { e.preventDefault(); if (items[0]) open(items[0].to); }}>
            <Input variant="search" aria-label="Search" placeholder="Search brands, prompts and pages" value={query} onChange={(e) => setQuery(e.target.value)} mb={2} />
          </form>
          <Stack spacing={0}>
            {items.map((i) => (
              <Button key={i.to} variant="ghost" justifyContent="space-between" gap={4} px={3} onClick={() => open(i.to)}>
                <Text as="span" overflow="hidden" textOverflow="ellipsis">{i.label}</Text>
                <Text as="span" fontSize="xs" color="muted-foreground">{i.kind}</Text>
              </Button>
            ))}
            {items.length ? null : <Text px={3} py={6} color="muted-foreground">Nothing found.</Text>}
          </Stack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
