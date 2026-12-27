import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Button, HStack, Stack, Table, Tag, Tbody, Td, Text, Th, Thead, Tr, VisuallyHidden } from '@ds';
import type { Brand } from '../data/types';
import { BrandDialog } from '../dialogs/BrandDialog';
import { useStore } from '../state/store';
import { ButtonIcon, cell, CellLink, Chips, Dash, IconTip, PageHeader, RowMenu, SearchField, TableBox, Toolbar } from '../ui';

export function BrandsPage() {
  const { brands, prompts, starred, toggleStar, notify } = useStore();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Brand | 'new' | null>(null);
  const navigate = useNavigate();
  const rows = brands.filter((b) => b.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Stack as="main" spacing={6} p={{ base: 4, md: 6 }}>
      <PageHeader title="All brands">
        <Button as={RouterLink} to="/compare" size="sm" variant="outline">Compare brands</Button>
        <Button size="sm" leftIcon={<ButtonIcon name="Add" />} onClick={() => setEditing('new')}>Add brand</Button>
      </PageHeader>
      <Stack spacing={2}>
      <Toolbar><SearchField label="Search brands" value={query} onChange={setQuery} /></Toolbar>
      <TableBox cards>
        <Table>
          <Thead><Tr><Th>Brand</Th><Th>Website</Th><Th>Other names</Th><Th>Prompts</Th><Th>Last run</Th><Th w="1%"><VisuallyHidden>Actions</VisuallyHidden></Th></Tr></Thead>
          <Tbody>
            {rows.map((b) => {
              const list = prompts[b.id] ?? [];
              const lastRun = list.map((p) => p.lastRun).filter((d) => d !== null).sort((a, z) => Date.parse(z) - Date.parse(a))[0];
              const star = starred.includes(b.id);
              return (
                <Tr key={b.id}>
                  <Td {...cell.title}><HStack spacing={2}><CellLink as={RouterLink} to={`/brands/${b.id}/prompts`}>{b.name}</CellLink>{b.sharedBy ? <Tag size="xs">Shared</Tag> : null}</HStack></Td>
                  <Td>{b.website || <Dash />}</Td>
                  <Td><Chips values={b.aliases} /></Td>
                  <Td {...cell.fact('Prompts')}>{list.length ? <>{list.length}<Text as="span" display={{ base: 'none', md: 'inline' }}>{list.length === 1 ? ' prompt' : ' prompts'}</Text></> : <Dash />}</Td>
                  <Td {...cell.fact('Last run')}>{lastRun ?? <Dash />}</Td>
                  <Td {...cell.action}>
                    {/* The star is last, so stars line up in rows without a menu. Shared brands can't be edited. */}
                    <HStack spacing={1} justify="flex-end">
                      {b.sharedBy ? null : <RowMenu label={b.name} items={[{ label: 'Edit brand', onClick: () => setEditing(b) }]} />}
                      <IconTip label={star ? `Unstar ${b.name}` : `Star ${b.name} to keep it in the rail`} icon={star ? 'StarFilled' : 'Star'} variant="ghost" aria-pressed={star} onClick={() => toggleStar(b.id)} />
                    </HStack>
                  </Td>
                </Tr>
              );
            })}
            {rows.length ? null : <Tr><Td colSpan={6} {...cell.message}><HStack><Text color="muted-foreground">No brands match.</Text><Button size="sm" variant="link" onClick={() => setQuery('')}>Clear search</Button></HStack></Td></Tr>}
          </Tbody>
        </Table>
      </TableBox>
      </Stack>
      {editing ? (
        <BrandDialog brand={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)}
          onSaved={(id) => (editing === 'new' ? navigate(`/brands/${id}/prompts`) : notify('Brand saved'))} />
      ) : null}
    </Stack>
  );
}
