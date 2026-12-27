import { useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertDialog, AlertDialogBody, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogOverlay, Box, Button, Card, CardBody,
  Checkbox, CloseButton, Flex, FormControl, FormErrorIcon, FormErrorMessage, FormLabel, Heading, HStack, Icon, IconButton, Icons, Input, InputGroup, InputLeftElement,
  InputRightElement, Link, Menu, MenuButton, MenuItem, MenuList, Modal, ModalBody, ModalCloseButton, ModalContent, ModalFooter, ModalHeader,
  ModalOverlay, Popover, PopoverBody, PopoverContent, PopoverFooter, PopoverTrigger, Portal, Select, SimpleGrid, Spacer, Stack, Stat, StatHelpText,
  StatLabel, StatNumber, Tab, TableContainer, TabList, TabPanel, TabPanels, Tabs, Tag, TagCloseButton, TagLabel, Text, Tooltip, VisuallyHidden,
  type IconButtonProps, type IconName, type InputGroupProps, type LinkProps,
} from '@ds';
import { STATUS_LABEL } from '../data/sample';
import type { PromptStatus } from '../data/types';

/** Title and page actions on one line. `beside` is for a status or label next to the title. `meta` is a quiet line of text below, so the title sits at the same height on every page. */
export function PageHeader({ title, beside, meta, children }: { title: string; beside?: ReactNode; meta?: ReactNode; children?: ReactNode }) {
  return (
    <Flex align="flex-start" justify="space-between" gap={4} wrap={{ base: 'wrap', md: 'nowrap' }}>
      <Stack spacing={1} minW={0}>
        <Flex align="center" minH="36px" wrap="wrap" columnGap={4} rowGap={1}><Heading as="h1" size="lg">{title}</Heading>{beside ? <HStack spacing={3}>{beside}</HStack> : null}</Flex>
        {meta}
      </Stack>
      {children ? <HStack spacing={2} flex="none" maxW="full" minH="36px">{children}</HStack> : null}
    </Flex>
  );
}

/** Sample results use "–" where a platform gave no value. */
export const orDash = (value: string | number) => (value === '–' ? <Dash /> : value);
/** Marks an empty value. Screen readers hear "None". */
export const Dash = () => <Text as="span" color="muted-foreground"><span aria-hidden>–</span><VisuallyHidden>None</VisuallyHidden></Text>;

/** Status that is only read, not switched. The icon carries the meaning as well as the colour. */
export function StatusText({ tone = 'neutral', children }: { tone?: 'error' | 'success' | 'neutral'; children: ReactNode }) {
  const icon = { error: Icons.Warning, success: Icons.Check, neutral: Icons.Error }[tone];
  return (
    <HStack spacing={2} color={tone === 'error' ? 'destructive-text' : tone === 'neutral' ? 'muted-foreground' : undefined}>
      <Icon as={icon} boxSize="icon-sm" aria-hidden /><Text as="span">{children}</Text>
    </HStack>
  );
}

/** Status of a prompt where it can't be switched. */
export function PromptStatusText({ status }: { status: PromptStatus }) {
  return <StatusText tone={status === 'failed' ? 'error' : status === 'on' ? 'success' : 'neutral'}>{STATUS_LABEL[status]}</StatusText>;
}

/** Icon button whose label shows on hover. */
export function IconTip({ label, icon, ...props }: { label: string; icon: IconName } & Omit<IconButtonProps, 'aria-label' | 'icon'>) {
  return (
    <Tooltip label={label}>
      <IconButton aria-label={label} icon={<Icon as={Icons[icon]} boxSize="icon-sm" />} size="sm" variant="outline" {...props} />
    </Tooltip>
  );
}

export const ButtonIcon = ({ name }: { name: IconName }) => <Icon as={Icons[name]} boxSize="icon-sm" aria-hidden />;

/** Shares the rows of KpiRow, so labels, numbers and help lines each line up across cards, also when one of them wraps. */
const kpiRows = { display: 'grid', gridTemplateRows: 'subgrid', gridRow: 'span 3' };

/** Give every card in a row a `help` line, or none of them. */
export function Kpi({ label, value, help }: { label: string; value: ReactNode; help?: string }) {
  return (
    <Card size="sm" mb={{ base: 2, md: 4 }} {...kpiRows}>
      <CardBody {...kpiRows}>
        <Stat {...kpiRows} sx={{ '& > dl': kpiRows }}>
          <StatLabel mb={2}>{label}</StatLabel>
          <StatNumber>{value}</StatNumber>
          {help ? <StatHelpText mt={2}>{help}</StatHelpText> : null}
        </Stat>
      </CardBody>
    </Card>
  );
}
/** Four per row, two on a phone. With an odd number, the last card fills the phone's row. The gap between rows is a margin on the cards, so it stays out of the rows inside them. */
export const KpiRow = ({ children }: { children: ReactNode }) => (
  <SimpleGrid columns={{ base: 2, md: 4 }} columnGap={{ base: 2, md: 4 }} rowGap={0} mb={{ base: -2, md: -4 }} sx={{ '& > :last-child:nth-of-type(odd)': { gridColumn: { base: 'span 2', md: 'auto' } } }}>{children}</SimpleGrid>
);

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <Flex direction="column" align="center" textAlign="center" gap={4} px={6} py={16} border="1px solid" borderColor="border">
      <Stack spacing={2} maxW="440px">
        <Text fontFamily="serif" fontSize="xl">{title}</Text>
        {children ? <Text color="muted-foreground">{children}</Text> : null}
      </Stack>
      {action}
    </Flex>
  );
}

export function SearchField({ label, value, onChange, w = { base: 'full', sm: '280px' } }: { w?: InputGroupProps['w']; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <InputGroup size="sm" w={w}>
      <InputLeftElement color="muted-foreground"><ButtonIcon name="Search" /></InputLeftElement>
      <Input variant="search" aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} />
      {value ? <InputRightElement><CloseButton size="sm" aria-label="Clear search" onClick={() => onChange('')} /></InputRightElement> : null}
    </InputGroup>
  );
}

export function Pager({ page, size, total, unit, onChange }: { page: number; size: number; total: number; unit?: string; onChange: (page: number) => void }) {
  const last = Math.max(0, Math.ceil(total / size) - 1);
  return (
    <Flex align="center" justify="space-between" color="muted-foreground" fontSize="xs">
      <Text>{total ? `${page * size + 1}–${Math.min(total, (page + 1) * size)}` : 0} of {total}{unit ? ` ${unit}` : ''}</Text>
      <HStack spacing={2}>
        <IconTip label="Previous page" icon="ChevronLeft" isDisabled={page === 0} onClick={() => onChange(page - 1)} />
        <IconTip label="Next page" icon="ChevronRight" isDisabled={page >= last} onClick={() => onChange(page + 1)} />
      </HStack>
    </Flex>
  );
}

/** Which part of the phone card a table cell becomes. Cells without one are left out of the card. */
export const cell = {
  select: { 'data-cell': 'select' },
  title: { 'data-cell': 'title', position: 'relative' } as const,
  fact: (label: string) => ({ 'data-cell': 'fact', 'data-label': label }),
  action: { 'data-cell': 'action' },
  message: { 'data-cell': 'message' },
};

const phoneCards = {
  '@media (max-width: 47.99em)': {
    whiteSpace: 'normal',
    'table, tbody, thead': { display: 'block' },
    'thead tr': { display: 'block' },
    th: { display: 'none' },
    'th[data-cell=select]': { display: 'flex', alignItems: 'center', gap: '12px', w: 'full', h: '45px', borderRightWidth: 0, _after: { content: '"Select all"' } },
    'tbody tr': {
      display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr) auto', alignItems: 'center', columnGap: 0, rowGap: '4px',
      px: '16px', py: '12px', borderBottom: '1px solid', borderColor: 'border', _last: { borderBottom: 0 },
    },
    td: { display: 'none' },
    'td[data-cell]': { display: 'block', w: 'auto', h: 'auto', p: 0, border: 0, gridRow: 1 },
    'td[data-cell=select]': { gridColumn: 1, pr: '12px' },
    'td[data-cell=title]': { gridColumn: 2, lineHeight: '1.4', minH: '32px', display: 'flex', alignItems: 'center' },
    'td[data-cell=title] p': { maxW: 'full', whiteSpace: 'normal', lineHeight: '1.4' },
    'td[data-cell=action]': { gridColumn: 3, pl: '8px' },
    'td[data-cell=message]': { gridColumn: '1 / -1' },
    'td[data-cell=fact]': {
      gridRow: 'auto', gridColumn: '2 / -1', display: 'flex', alignItems: 'center', minH: '24px', textAlign: 'start',
      _before: { content: 'attr(data-label)', color: 'muted-foreground', fontSize: 'xs', w: '88px', flex: 'none' },
    },
  },
};

/** Scrolls a wide table sideways, so the page never does. With `cards`, rows become cards on a phone: mark cells with `cell`. */
export const TableBox = ({ cards, children }: { cards?: boolean; children: ReactNode }) => (
  <TableContainer w="full" position="relative" sx={cards ? phoneCards : undefined}>{children}</TableContainer>
);

const cellLine = { textDecorationColor: 'muted-foreground' };
/** Link inside a table cell, with a click area at least 24px high. Its underline is faint until you point at the row or tab to the link.
 * In a `cell.title` cell the link covers the whole cell, so a click anywhere in it opens the row. */
export const CellLink = (props: LinkProps & { to?: string }) => (
  <Link textDecorationColor="border" _hover={cellLine} _focusVisible={{ ...cellLine, boxShadow: 'outline' }} sx={{ 'tr:hover &': cellLine, '[data-cell=title] &::before': { content: '""', position: 'absolute', inset: 0 } }}
    display={props.as === 'button' ? 'inline-block' : undefined} lineHeight="24px" py={props.as === 'button' ? 0 : '4px'} {...props} />
);

/** One line of text that ends in an ellipsis inside a table cell. */
export function Clip({ children, w = '360px' }: { children: ReactNode; w?: string }) {
  return <Text maxW={w} noOfLines={1} display="block" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap" lineHeight="24px">{children}</Text>;
}

export function Chips({ values, none, max = 2 }: { values: string[]; none?: string; max?: number }) {
  if (!values.length) return none ? <Text as="span" color="muted-foreground">{none}</Text> : <Dash />;
  return (
    <HStack spacing={1} flexWrap={{ base: 'wrap', md: 'nowrap' }}>
      {values.slice(0, max).map((v) => <Tag key={v} size="xs" whiteSpace="nowrap">{v}</Tag>)}
      {values.length > max ? <Tooltip label={values.slice(max).join(', ')}><Tag size="xs" tabIndex={0} position="relative" _focusVisible={{ boxShadow: 'outline' }}><span aria-hidden>+{values.length - max}</span><VisuallyHidden>and {values.slice(max).join(', ')}</VisuallyHidden></Tag></Tooltip> : null}
    </HStack>
  );
}

export function RowMenu({ label, items }: { label: string; items: { label: string; onClick: () => void }[] }) {
  return (
    <Menu placement="bottom-end" isLazy>
      <Tooltip label="Options">
        <MenuButton as={IconButton} aria-label={`Options for ${label}`} size="sm" variant="ghost" icon={<ButtonIcon name="MoreVertical" />} />
      </Tooltip>
      <Portal><MenuList>{items.map((i) => <MenuItem key={i.label} onClick={i.onClick}>{i.label}</MenuItem>)}</MenuList></Portal>
    </Menu>
  );
}

// Selection -----------------------------------------------------------------

export function useSelection(visible: string[], all: string[] = visible) {
  const [picked, setPicked] = useState<string[]>([]);
  const ids = useMemo(() => picked.filter((id) => all.includes(id)), [picked, all]);
  const allOn = visible.length > 0 && visible.every((id) => ids.includes(id));
  return {
    ids,
    count: ids.length,
    allOn,
    someOn: ids.length > 0 && !allOn,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => setPicked(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]),
    toggleAll: () => setPicked(allOn ? ids.filter((x) => !visible.includes(x)) : [...new Set([...ids, ...visible])]),
    set: setPicked,
    clear: () => setPicked([]),
  };
}
export type Selection = ReturnType<typeof useSelection>;

export const SelectAll = ({ selection, label = 'Select all' }: { selection: Selection; label?: string }) => (
  <Checkbox aria-label={label} isChecked={selection.allOn} isIndeterminate={selection.someOn} onChange={selection.toggleAll} display="flex" />
);
export const SelectRow = ({ selection, id, label }: { selection: Selection; id: string; label: string }) => (
  <Checkbox aria-label={`Select ${label}`} isChecked={selection.has(id)} onChange={() => selection.toggle(id)} display="flex" />
);

/** One 40px row above a table. Bulk actions take the place of the tools, so selecting never moves the table. */
export function Toolbar({ selection, bulk, children }: { selection?: Selection; bulk?: ReactNode; children?: ReactNode }) {
  if (selection?.count) {
    return (
      <Flex minH="40px" align="center" gap={2} px={3} bg="accent" wrap="wrap" role="toolbar" aria-label="Bulk actions">
        <Text aria-live="polite">{selection.count} selected</Text>
        {bulk}
        <IconTip label="Clear selection" icon="Close" variant="ghost" onClick={selection.clear} />
      </Flex>
    );
  }
  return <Flex minH="40px" align="center" gap={2} wrap="wrap">{children}</Flex>;
}
export { Spacer };

// Filters -------------------------------------------------------------------

export type FilterField = { key: string; label: string; options: string[] };
export type FilterValue = Record<string, string>;

type FiltersProps = { fields: FilterField[]; value: FilterValue; onChange: (v: FilterValue) => void; buttonRef?: RefObject<HTMLButtonElement | null> };

/** With `hideTags`, show the picked filters elsewhere with FilterTags. */
export function Filters({ fields, value, onChange, buttonRef, hideTags }: FiltersProps & { hideTags?: boolean }) {
  const ownRef = useRef<HTMLButtonElement>(null);
  const ref = buttonRef ?? ownRef;
  const [draft, setDraft] = useState(value);
  const active = fields.filter((f) => value[f.key]);
  return (
    <>
      <Popover placement={hideTags ? 'bottom-end' : 'bottom-start'} onOpen={() => setDraft(value)} isLazy>
        {({ onClose }) => (
          <>
            <PopoverTrigger>
              <Button ref={ref} size="sm" variant="outline" leftIcon={<ButtonIcon name="Filter" />}>Filter{active.length && !hideTags ? ` · ${active.length}` : ''}</Button>
            </PopoverTrigger>
            <Portal>
              <PopoverContent aria-label="Filter">
                <PopoverBody>
                  <Stack spacing={3}>
                    {fields.map((f) => (
                      <Picker key={f.key} label={f.label} empty="Any" options={f.options} value={draft[f.key] ?? ''} onChange={(v) => setDraft({ ...draft, [f.key]: v })} />
                    ))}
                  </Stack>
                </PopoverBody>
                <PopoverFooter display="flex" justifyContent="flex-end" gap={2}>
                  <Button size="sm" variant="outline" onClick={() => { onChange({}); onClose(); }}>Clear</Button>
                  <Button size="sm" onClick={() => { onChange(draft); onClose(); }}>Apply</Button>
                </PopoverFooter>
              </PopoverContent>
            </Portal>
          </>
        )}
      </Popover>
      {hideTags ? null : <FilterTags fields={fields} value={value} onChange={onChange} buttonRef={ref} />}
    </>
  );
}

/** The picked filters, each with a button to remove it. Focus then goes to the Filter button, because the removed one is gone. */
export function FilterTags({ fields, value, onChange, buttonRef }: FiltersProps) {
  const change = (v: FilterValue) => { onChange(v); buttonRef?.current?.focus(); };
  const active = fields.filter((f) => value[f.key]);
  return (
    <>
      {active.map((f) => (
        <Tag key={f.key} size="sm">
          <TagLabel>{f.label}: {value[f.key]}</TagLabel>
          <TagCloseButton aria-label={`Remove filter ${f.label}`} onClick={() => change({ ...value, [f.key]: '' })} />
        </Tag>
      ))}
      {active.length > 1 ? <Button size="sm" variant="link" onClick={() => change({})}>Clear all</Button> : null}
    </>
  );
}

/** Error under a field, with an icon. Shows only while its FormControl is invalid. */
export const FieldError = ({ children }: { children?: ReactNode }) => <FormErrorMessage gap={1}><FormErrorIcon boxSize="icon-sm" />{children}</FormErrorMessage>;

/** Label plus select. `empty` is the option for no value. */
export function Picker({ label, value, onChange, options, empty, isRequired, isDisabled, helper, error }: {
  label: string; value: string; onChange: (v: string) => void; options: (string | { value: string; label: string })[]; empty: string;
  isRequired?: boolean; isDisabled?: boolean; helper?: ReactNode; error?: string;
}) {
  return (
    <FormControl isRequired={isRequired} isDisabled={isDisabled} isInvalid={Boolean(error)}>
      <FormLabel>{label}</FormLabel>
      <Select size="sm" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{empty}</option>
        {options.map((o) => (typeof o === 'string' ? <option key={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
      </Select>
      <FieldError>{error}</FieldError>
      {helper}
    </FormControl>
  );
}

// Tabs ----------------------------------------------------------------------

/** Line tabs whose open tab lives in the URL (?tab=…), so every tab can be linked to. */
export function PageTabs({ tabs, param = 'tab' }: { tabs: { label: string; count?: number; content: ReactNode }[]; param?: string }) {
  const [params, setParams] = useSearchParams();
  const slug = (s: string) => s.toLowerCase().replace(/\s+/g, '-');
  const index = Math.max(0, tabs.findIndex((t) => slug(t.label) === params.get(param)));
  const go = (i: number) => {
    const next = new URLSearchParams(params);
    if (i) next.set(param, slug(tabs[i].label)); else next.delete(param);
    setParams(next, { replace: true });
  };
  return (
    <Tabs variant="line" index={index} onChange={go} isLazy>
      <TabList overflowX="auto" overflowY="hidden">
        {tabs.map((t) => (
          <Tab key={t.label} whiteSpace="nowrap" gap={2}>
            {t.label}{t.count === undefined ? null : <Text as="span" color="muted-foreground" fontSize="xs">{t.count}</Text>}
          </Tab>
        ))}
      </TabList>
      <TabPanels>{tabs.map((t) => <TabPanel key={t.label}><Stack spacing={4}>{t.content}</Stack></TabPanel>)}</TabPanels>
    </Tabs>
  );
}

/** Segmented control for switching a view in place. */
export function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: { value: T; label: string; count?: number }[]; onChange: (v: T) => void;
}) {
  return (
    <Box overflowX="auto" maxW="full">
      <Tabs index={options.findIndex((o) => o.value === value)} onChange={(i) => onChange(options[i].value)}>
        <TabList aria-label={label}>
          {options.map((o) => (
            <Tab key={o.value} whiteSpace="nowrap" gap={2}>{o.label}{o.count === undefined ? null : <Text as="span" fontSize="xs">{o.count}</Text>}</Tab>
          ))}
        </TabList>
      </Tabs>
    </Box>
  );
}

// Dialogs -------------------------------------------------------------------

/** `step` is the count above the title in a task of several steps, such as "Step 1 of 2". */
export function Dialog({ title, step, size, onClose, footer, children }: { title: ReactNode; step?: string; size?: string; onClose: () => void; footer?: ReactNode; children: ReactNode }) {
  return (
    <Modal isOpen onClose={onClose} size={size} scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{step ? <Text mb={1} fontFamily="body" fontSize="xs" color="muted-foreground">{step}</Text> : null}{title}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>{children}</ModalBody>
        {footer ? <ModalFooter gap={2}>{footer}</ModalFooter> : null}
      </ModalContent>
    </Modal>
  );
}

/** Return false from `onConfirm` to keep the dialog open, for example to show an error. */
export function ConfirmDialog({ title, cta, onConfirm, onClose, returnFocus, children }: {
  title: string; cta: string; onConfirm: () => void | false; onClose: () => void; returnFocus?: RefObject<HTMLElement | null>; children: ReactNode;
}) {
  const cancel = useRef<HTMLButtonElement>(null);
  return (
    <AlertDialog isOpen onClose={onClose} leastDestructiveRef={cancel} finalFocusRef={returnFocus as RefObject<HTMLElement>}>
      <AlertDialogOverlay />
      <AlertDialogContent>
        <AlertDialogHeader>{title}</AlertDialogHeader>
        <AlertDialogBody>{children}</AlertDialogBody>
        <AlertDialogFooter gap={2}>
          <Button size="sm" ref={cancel} variant="outline" onClick={onClose}>Cancel</Button>
          <Button size="sm" variant="destructive" onClick={() => { if (onConfirm() !== false) onClose(); }}>{cta}</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
