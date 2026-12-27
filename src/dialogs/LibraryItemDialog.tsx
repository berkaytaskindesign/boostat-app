import { useState } from 'react';
import { Button, Checkbox, FormControl, FormHelperText, FormLabel, HStack, Input, Stack, Textarea } from '@ds';
import type { LibraryItem, LibraryKind } from '../data/types';
import { plural, useStore } from '../state/store';
import { Dialog, FieldError } from '../ui';

export function LibraryItemDialog({ kind, item, brandIds, onClose }: { kind: LibraryKind; item?: LibraryItem; brandIds: string[]; onClose: () => void }) {
  const { brands, saveLibraryItem, notify } = useStore();
  const [name, setName] = useState(item?.name ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [usedBy, setUsedBy] = useState(item?.brandIds ?? brandIds);
  const [tried, setTried] = useState(false);
  const word = kind === 'tag' ? 'Tag' : 'Persona';

  const save = () => {
    if (!name.trim()) { setTried(true); return; }
    saveLibraryItem({ kind, name: name.trim(), description: description.trim(), brandIds: usedBy }, item?.id);
    notify(item ? `${word} saved` : `${word} added to ${usedBy.length ? plural(usedBy.length, 'brand') : 'the library'}`);
    onClose();
  };
  return (
    <Dialog title={`${item ? 'Edit' : 'New'} ${kind}`} size="sm" onClose={onClose}
      footer={<HStack><Button size="sm" variant="outline" onClick={onClose}>Cancel</Button><Button size="sm" onClick={save}>{item ? 'Save changes' : `Add ${kind}`}</Button></HStack>}>
      <Stack spacing={4}>
        <FormControl isRequired isInvalid={tried && !name.trim()}><FormLabel>Name</FormLabel><Input value={name} placeholder={kind === 'tag' ? 'e.g. Service' : 'e.g. Commuter'} onChange={(e) => setName(e.target.value)} /><FieldError>Enter a name.</FieldError></FormControl>
        {kind === 'persona' ? (
          <FormControl><FormLabel>Description</FormLabel><Textarea value={description} placeholder="Goals, expertise, tone, buying intent" onChange={(e) => setDescription(e.target.value)} /></FormControl>
        ) : null}
        <FormControl as="fieldset">
          <FormLabel as="legend">Used by</FormLabel>
          <FormHelperText mt={0} mb={3}>Optional. Pick none, one or several brands.</FormHelperText>
          <Stack spacing={3}>
            {brands.map((b) => (
              <Checkbox key={b.id} id={`use-${b.id}`} isChecked={usedBy.includes(b.id)} onChange={() => setUsedBy(usedBy.includes(b.id) ? usedBy.filter((x) => x !== b.id) : [...usedBy, b.id])}>{b.name}</Checkbox>
            ))}
          </Stack>
        </FormControl>
      </Stack>
    </Dialog>
  );
}
