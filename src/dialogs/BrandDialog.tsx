import { useState } from 'react';
import { Button, FormControl, FormHelperText, FormLabel, HStack, Input, Stack, Tag, TagCloseButton, TagLabel, Wrap } from '@ds';
import type { Brand } from '../data/types';
import { useStore } from '../state/store';
import { Dialog, FieldError } from '../ui';

export function BrandDialog({ brand, onClose, onSaved }: { brand?: Brand; onClose: () => void; onSaved: (id: string) => void }) {
  const { saveBrand } = useStore();
  const [name, setName] = useState(brand?.name ?? '');
  const [website, setWebsite] = useState(brand?.website ?? '');
  const [aliases, setAliases] = useState(brand?.aliases ?? []);
  const [alias, setAlias] = useState('');
  const [tried, setTried] = useState(false);

  const pending = alias.trim();
  const withPending = pending && !aliases.includes(pending) ? [...aliases, pending] : aliases;
  const save = () => {
    if (!name.trim()) { setTried(true); return; }
    onSaved(saveBrand({ name: name.trim(), website: website.trim(), aliases: withPending }, brand?.id));
    onClose();
  };
  return (
    <Dialog title={brand ? 'Edit brand' : 'Add brand'} size="sm" onClose={onClose}
      footer={<HStack><Button size="sm" variant="outline" onClick={onClose}>Cancel</Button><Button size="sm" onClick={save}>{brand ? 'Save changes' : 'Add brand'}</Button></HStack>}>
      <Stack spacing={4}>
        <FormControl isRequired isInvalid={tried && !name.trim()}><FormLabel>Brand name</FormLabel><Input value={name} onChange={(e) => setName(e.target.value)} /><FieldError>Enter a brand name.</FieldError></FormControl>
        <FormControl><FormLabel>Website</FormLabel><Input value={website} placeholder="example.com" onChange={(e) => setWebsite(e.target.value)} /></FormControl>
        <FormControl>
          <FormLabel>Other names</FormLabel>
          <Input value={alias} placeholder="Add a name and press Enter" onChange={(e) => setAlias(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setAliases(withPending); setAlias(''); } }} />
          {aliases.length ? (
            <Wrap mt={2} spacing={1}>
              {aliases.map((a) => <Tag key={a} size="sm"><TagLabel>{a}</TagLabel><TagCloseButton aria-label={`Remove ${a}`} onClick={() => setAliases(aliases.filter((x) => x !== a))} /></Tag>)}
            </Wrap>
          ) : null}
          <FormHelperText>Spellings and short names AI answers may use.</FormHelperText>
        </FormControl>
      </Stack>
    </Dialog>
  );
}
