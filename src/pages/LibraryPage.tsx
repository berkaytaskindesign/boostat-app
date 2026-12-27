import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Select, Stack, Table, Tbody, Td, Th, Thead, Tr, VisuallyHidden } from '@ds';
import type { LibraryItem, LibraryKind } from '../data/types';
import { LibraryItemDialog } from '../dialogs/LibraryItemDialog';
import { plural, useStore } from '../state/store';
import { ButtonIcon, cell, Chips, Clip, ConfirmDialog, Dash, IconTip, PageHeader, PageTabs, RowMenu, SelectAll, SelectRow, Spacer, StatusText, TableBox, Toolbar, useSelection } from '../ui';

const UNUSED = 'none';

export function LibraryPage() {
  const { library, exports } = useStore();
  const [params] = useSearchParams();
  const [brandId, setBrandId] = useState('');
  const [adding, setAdding] = useState<LibraryKind | null>(null);
  const tab = params.get('tab');
  const kind: LibraryKind | null = tab === 'exports' ? null : tab === 'tags' ? 'tag' : 'persona';

  const items = (k: LibraryKind) => library.filter((x) => x.kind === k && (!brandId || (brandId === UNUSED ? !x.brandIds.length : x.brandIds.includes(brandId))));
  // "Not used by any brand" doesn't apply to exports, so that tab falls back to all brands.
  const exportBrand = brandId === UNUSED ? '' : brandId;
  const exportRows = exports.filter((e) => !exportBrand || e.brandId === exportBrand);

  return (
    <Stack as="main" spacing={6} p={{ base: 4, md: 6 }}>
      <PageHeader title="Library">
        {kind ? <Button size="sm" leftIcon={<ButtonIcon name="Add" />} onClick={() => setAdding(kind)}>New {kind}</Button> : null}
      </PageHeader>
      <PageTabs tabs={[
        { label: 'Personas', count: items('persona').length, content: <Items kind="persona" items={items('persona')} filter={<BrandFilter value={brandId} onChange={setBrandId} withUnused />} /> },
        { label: 'Tags', count: items('tag').length, content: <Items kind="tag" items={items('tag')} filter={<BrandFilter value={brandId} onChange={setBrandId} withUnused />} /> },
        { label: 'Exports', count: exportRows.length, content: <Exports rows={exportRows} filter={<BrandFilter value={exportBrand} onChange={setBrandId} />} /> },
      ]} />
      {adding ? <LibraryItemDialog kind={adding} brandIds={brandId && brandId !== UNUSED ? [brandId] : []} onClose={() => setAdding(null)} /> : null}
    </Stack>
  );
}

function BrandFilter({ value, onChange, withUnused }: { value: string; onChange: (id: string) => void; withUnused?: boolean }) {
  const { brands } = useStore();
  return (
    <Select aria-label="Brand" size="sm" w="220px" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">All brands</option>
      {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
      {withUnused ? <option value={UNUSED}>Not used by any brand</option> : null}
    </Select>
  );
}

function Items({ kind, items, filter }: { kind: LibraryKind; items: LibraryItem[]; filter: React.ReactNode }) {
  const { brands, prompts, deleteLibraryItems, notify } = useStore();
  const [editing, setEditing] = useState<LibraryItem | null>(null);
  const [deleting, setDeleting] = useState<LibraryItem[] | null>(null);
  const selection = useSelection(items.map((x) => x.id));
  const names = (ids: string[]) => brands.filter((b) => ids.includes(b.id)).map((b) => b.name);
  const promptCount = (x: LibraryItem) => x.brandIds.reduce((n, id) => n + (prompts[id] ?? []).filter((p) => p[kind] === x.name).length, 0);
  const isPersona = kind === 'persona';
  const usedIn = names([...new Set(deleting?.flatMap((x) => x.brandIds))]);
  const what = deleting?.length === 1 ? `${kind} "${deleting[0].name}"` : plural(deleting?.length ?? 0, kind);

  return (
    <Stack spacing={2}>
      <Toolbar selection={selection} bulk={<><Spacer /><Button size="sm" variant="ghost" leftIcon={<ButtonIcon name="TrashCan" />} onClick={() => setDeleting(items.filter((x) => selection.has(x.id)))}>Delete</Button></>}>
        {filter}
      </Toolbar>
      <TableBox cards>
        <Table>
          <Thead>
            <Tr><Th w="48px" {...cell.select}><SelectAll selection={selection} /></Th><Th>{isPersona ? 'Persona' : 'Tag'}</Th>{isPersona ? <Th>Description</Th> : null}<Th>Used in</Th><Th isNumeric>Prompts</Th><Th w="64px"><VisuallyHidden>Options</VisuallyHidden></Th></Tr>
          </Thead>
          <Tbody>
            {items.map((x) => (
              <Tr key={x.id} bg={selection.has(x.id) ? 'accent' : undefined}>
                <Td {...cell.select}><SelectRow selection={selection} id={x.id} label={x.name} /></Td>
                <Td {...cell.title}>{x.name}</Td>
                {isPersona ? <Td>{x.description ? <Clip>{x.description}</Clip> : <Dash />}</Td> : null}
                <Td {...cell.fact('Used in')}><Chips values={names(x.brandIds)} none="Not used" /></Td>
                <Td isNumeric {...cell.fact('Prompts')}>{promptCount(x)}</Td>
                <Td textAlign="center" {...cell.action}><RowMenu label={x.name} items={[{ label: 'Edit', onClick: () => setEditing(x) }, { label: 'Delete', onClick: () => setDeleting([x]) }]} /></Td>
              </Tr>
            ))}
            {items.length ? null : <Tr><Td colSpan={6} {...cell.message} color="muted-foreground">Nothing here yet. Try another brand filter.</Td></Tr>}
          </Tbody>
        </Table>
      </TableBox>
      {editing ? <LibraryItemDialog kind={kind} item={editing} brandIds={[]} onClose={() => setEditing(null)} /> : null}
      {deleting ? (
        <ConfirmDialog title={`Delete ${what}?`} cta="Delete" onClose={() => setDeleting(null)}
          onConfirm={() => { deleteLibraryItems(deleting.map((x) => x.id)); selection.clear(); notify(`${plural(deleting.length, kind)} deleted`); }}>
          {usedIn.length ? `Used in ${usedIn.join(', ')}. Prompts there keep their text and lose the ${kind}.` : 'No brand uses it.'} This can't be undone.
        </ConfirmDialog>
      ) : null}
    </Stack>
  );
}

function Exports({ rows, filter }: { rows: ReturnType<typeof useStore>['exports']; filter: React.ReactNode }) {
  const { brands, retryExport, notify } = useStore();
  return (
    <Stack spacing={2}>
      <Toolbar>{filter}</Toolbar>
      <TableBox cards>
        <Table>
          <Thead><Tr><Th>Date</Th><Th>Brand</Th><Th>Type</Th><Th isNumeric>Rows</Th><Th>Status</Th><Th w="64px"><VisuallyHidden>Action</VisuallyHidden></Th></Tr></Thead>
          <Tbody>
            {rows.map((e) => {
              const done = e.status === 'Done';
              return (
                <Tr key={e.id}>
                  <Td {...cell.fact('Date')}>{e.date}</Td><Td>{brands.find((b) => b.id === e.brandId)?.name ?? <Dash />}</Td><Td {...cell.title}>{e.type}</Td><Td isNumeric>{done ? e.rows : <Dash />}</Td>
                  <Td {...cell.fact('Status')}><StatusText tone={done ? 'success' : 'error'}>{e.status}</StatusText></Td>
                  <Td textAlign="center" {...cell.action}>{done ? <IconTip label="Download" icon="Download" variant="ghost" onClick={() => notify(`Download started: ${e.type}, ${e.date}`)} /> : <IconTip label="Retry" icon="Refresh" variant="ghost" onClick={() => retryExport(e)} />}</Td>
                </Tr>
              );
            })}
            {rows.length ? null : <Tr><Td colSpan={6} {...cell.message} color="muted-foreground">Nothing here yet. Try another brand filter.</Td></Tr>}
          </Tbody>
        </Table>
      </TableBox>
    </Stack>
  );
}
