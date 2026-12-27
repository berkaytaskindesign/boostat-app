import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Button, ButtonGroup, HStack, IconButton, Menu, MenuButton, MenuItem, MenuList, Portal, Stack, Switch, Table, Tag, Tbody, Td, Text, Th, Thead, Tr,
} from '@ds';
import { STATUS_LABEL } from '../data/sample';
import type { Prompt } from '../data/types';
import { AddPromptsDialog, type AddSource } from '../dialogs/AddPromptsDialog';
import { useOpenBrand } from '../layout/BrandLayout';
import { plural, useStore } from '../state/store';
import {
  ButtonIcon, cell, CellLink, Clip, ConfirmDialog, Dash, Dialog, EmptyState, Filters, Kpi, KpiRow, PageHeader, Pager, Picker, SearchField, SelectAll, SelectRow, Spacer, PromptStatusText, TableBox, Toolbar, useSelection,
  type FilterField, type FilterValue,
} from '../ui';
import { matchesFilters, usePromptFields } from './promptFilters';

const PAGE_SIZE = 10;

export function PromptsPage() {
  const open = useOpenBrand();
  const { brand, prompts } = open;
  const [adding, setAdding] = useState<AddSource | null>(null);
  return (
    <>
      <PageHeader title="Prompts">
        <ButtonGroup isAttached size="sm">
          <Button leftIcon={<ButtonIcon name="Add" />} onClick={() => setAdding('ai')}>Add prompt</Button>
          <Menu placement="bottom-end">
            <MenuButton as={IconButton} aria-label="More ways to add" icon={<ButtonIcon name="ChevronDown" />} borderLeft="1px solid" borderColor="primary-foreground" />
            <Portal>
              <MenuList>
                <MenuItem onClick={() => setAdding('seo')}>Convert SEO keywords</MenuItem>
                <MenuItem onClick={() => setAdding('import')}>Import from Excel</MenuItem>
              </MenuList>
            </Portal>
          </Menu>
        </ButtonGroup>
      </PageHeader>
      {prompts.length ? <PromptTable /> : (
        <EmptyState title="No prompts yet" action={<Button size="sm" leftIcon={<ButtonIcon name="Add" />} onClick={() => setAdding('ai')}>Add prompt</Button>}>
          Prompts are the questions Boostat asks AI platforms about {brand.name}. Add one to see where the brand shows up. Each new prompt uses 1 credit.
        </EmptyState>
      )}
      {adding ? <AddPromptsDialog brand={open} source={adding} onClose={() => setAdding(null)} /> : null}
    </>
  );
}

function PromptTable() {
  const { brand, prompts, personas, tags } = useOpenBrand();
  const { updatePrompts, deletePrompts, scanPrompts, startExport, notify } = useStore();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<FilterValue>({});
  const [pageWanted, setPage] = useState(0);
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null);
  const fields: FilterField[] = usePromptFields(prompts);

  const matches = prompts.filter((p) => p.text.toLowerCase().includes(query.trim().toLowerCase()) && matchesFilters(p, filters));
  const page = Math.min(pageWanted, Math.max(0, Math.ceil(matches.length / PAGE_SIZE) - 1));
  const rows = matches.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const selection = useSelection(rows.map((p) => p.id), prompts.map((p) => p.id));
  const { ids, count } = selection;

  return (
    <>
      <KpiRow>
        <Kpi label="Total prompts" value={prompts.length} />
        <Kpi label="Active prompts" value={prompts.filter((p) => p.status === 'on').length} />
      </KpiRow>
      <Stack spacing={2}>
        <Toolbar selection={selection} bulk={
          <>
            {selection.allOn && count < matches.length ? <Button size="sm" variant="link" onClick={() => selection.set(matches.map((p) => p.id))}>Select all {matches.length}</Button> : null}
            <Spacer />
            <Button size="sm" variant="ghost" leftIcon={<ButtonIcon name="Edit" />} onClick={() => setDialog('edit')}>Edit</Button>
            <Button size="sm" variant="ghost" leftIcon={<ButtonIcon name="Refresh" />} onClick={() => { if (scanPrompts(brand.id, ids)) selection.clear(); }}>Scan</Button>
            <Button size="sm" variant="ghost" leftIcon={<ButtonIcon name="TrashCan" />} onClick={() => setDialog('delete')}>Delete</Button>
          </>
        }>
          <SearchField label="Search prompts" value={query} onChange={(v) => { setQuery(v); setPage(0); }} />
          <Filters fields={fields} value={filters} onChange={(v) => { setFilters(v); setPage(0); }} />
          <Spacer />
          <Button size="sm" variant="outline" leftIcon={<ButtonIcon name="Download" />} onClick={() => startExport(brand.id, 'Prompts', matches.length)}>Export</Button>
        </Toolbar>
        <TableBox cards>
          <Table>
            <Thead><Tr><Th w="48px" {...cell.select}><SelectAll selection={selection} label="Select all on this page" /></Th><Th>Prompt</Th><Th>Country</Th><Th>Persona</Th><Th>Tag</Th><Th>Status</Th><Th>Last run</Th></Tr></Thead>
            <Tbody>
              {rows.map((p) => (
                <Tr key={p.id} bg={selection.has(p.id) ? 'accent' : undefined}>
                  <Td {...cell.select}><SelectRow selection={selection} id={p.id} label={p.text} /></Td>
                  <Td {...cell.title}><Clip w="256px"><CellLink as={RouterLink} to={p.id}>{p.text}</CellLink></Clip></Td>
                  <Td>{p.country}</Td>
                  <Td>{p.persona || <Dash />}</Td>
                  <Td>{p.tag ? <Tag size="xs">{p.tag}</Tag> : <Dash />}</Td>
                  <StatusCell prompt={p} onToggle={() => updatePrompts(brand.id, [p.id], { status: p.status === 'on' ? 'off' : 'on' })} />
                  <Td {...cell.fact('Last run')}>{p.scanning ? 'Scanning…' : p.lastRun ?? <Dash />}</Td>
                </Tr>
              ))}
              {rows.length ? null : (
                <Tr><Td colSpan={7} {...cell.message}><HStack><Text color="muted-foreground">No prompts match.</Text><Button size="sm" variant="link" onClick={() => { setQuery(''); setFilters({}); }}>Clear search and filters</Button></HStack></Td></Tr>
              )}
            </Tbody>
          </Table>
        </TableBox>
        <Pager page={page} size={PAGE_SIZE} total={matches.length} onChange={setPage} />
      </Stack>
      {dialog === 'delete' ? (
        <ConfirmDialog title={`Delete ${plural(count, 'prompt')}?`} cta={`Delete ${count}`} onClose={() => setDialog(null)}
          onConfirm={() => { deletePrompts(brand.id, ids); selection.clear(); notify(`${plural(count, 'prompt')} deleted`); }}>
          Their scan results and triggers go too. This can't be undone.
        </ConfirmDialog>
      ) : null}
      {dialog === 'edit' ? (
        <EditPromptsDialog count={count} personas={personas} tags={tags} onClose={() => setDialog(null)}
          onSave={(patch) => { updatePrompts(brand.id, ids, patch); selection.clear(); notify(`${plural(count, 'prompt')} updated`); }} />
      ) : null}
    </>
  );
}

/** The whole cell flips the switch. Failed and not meaningful prompts can't be switched on or off. */
function StatusCell({ prompt, onToggle }: { prompt: Prompt; onToggle: () => void }) {
  if (prompt.status !== 'on' && prompt.status !== 'off') return <Td {...cell.fact('Status')}><PromptStatusText status={prompt.status} /></Td>;
  return (
    // A click on the switch already flips it, so only the rest of the cell is handled here.
    <Td {...cell.fact('Status')} cursor="pointer" _hover={{ bg: 'accent' }} onClick={(e) => { if (!(e.target as Element).closest('label')) onToggle(); }}>
      <HStack spacing={2}><Switch size="sm" aria-label={`Active: ${prompt.text}`} isChecked={prompt.status === 'on'} onChange={onToggle} display="flex" /><Text>{STATUS_LABEL[prompt.status]}</Text></HStack>
    </Td>
  );
}

function EditPromptsDialog({ count, personas, tags, onSave, onClose }: {
  count: number; personas: string[]; tags: string[]; onSave: (patch: Partial<Prompt>) => void; onClose: () => void;
}) {
  const [persona, setPersona] = useState('');
  const [tag, setTag] = useState('');
  return (
    <Dialog title={`Edit ${plural(count, 'prompt')}`} size="sm" onClose={onClose}
      footer={
        <>
          <Button size="sm" variant="outline" onClick={onClose}>Cancel</Button>
          <Button size="sm" isDisabled={!persona && !tag} onClick={() => { onSave({ ...(persona && { persona }), ...(tag && { tag }) }); onClose(); }}>Save changes</Button>
        </>
      }>
      <Stack spacing={4}>
        <Text color="muted-foreground">Change persona or tag for every selected prompt. Leave a field on "Keep as is" to leave it alone.</Text>
        <Picker label="Persona" empty="Keep as is" options={personas} value={persona} onChange={setPersona} />
        <Picker label="Tag" empty="Keep as is" options={tags} value={tag} onChange={setTag} />
      </Stack>
    </Dialog>
  );
}
