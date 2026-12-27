import { useState } from 'react';
import {
  Avatar, Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, ButtonGroup,
  Card, CardBody, Checkbox, Divider, Drawer, DrawerBody, DrawerCloseButton, DrawerContent, DrawerHeader, DrawerOverlay, FormControl, FormHelperText, FormLabel, HStack, IconButton, Input, Kbd,
  Link, ListItem, Menu, MenuButton, MenuItem, MenuItemOption, MenuList, MenuOptionGroup, Popover, PopoverBody, PopoverContent, PopoverFooter, PopoverTrigger, Portal, Progress, Radio, RadioGroup, Stack, Switch,
  Tab, Table, TabList, Tabs, Tag, TagCloseButton, TagLabel, Tbody, Td, Text, Textarea, Th, Thead, Tooltip, Tr, UnorderedList, useDisclosure, useToast, VisuallyHidden, Wrap,
} from '@ds';
import { ButtonIcon, cell, CellLink, Chips, ConfirmDialog, Dash, Dialog, FieldError, IconTip, Picker, RowMenu, SearchField, TableBox } from '../../ui';
import type { Entry } from './types';

const theme = (file: string) => `src/design-system/theme/components/${file}.ts`;

function Search() {
  const [value, setValue] = useState('');
  return <SearchField label="Search prompts" value={value} onChange={setValue} />;
}
function Pick({ error }: { error?: string }) {
  const [value, setValue] = useState('');
  return <Picker label="Country" empty="Select country" options={['Belgium', 'Germany', 'Netherlands']} value={value} onChange={setValue} isRequired error={value ? undefined : error} />;
}
function DialogDemo() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  return (
    <>
      <Button size="sm" variant="outline" onClick={onOpen}>Open dialog</Button>
      {isOpen ? (
        <Dialog title="Edit brand" size="sm" onClose={onClose} footer={<><Button size="sm" variant="outline" onClick={onClose}>Cancel</Button><Button size="sm" onClick={onClose}>Save changes</Button></>}>
          <FormControl><FormLabel>Brand name</FormLabel><Input defaultValue="Kestrel Bikes" /></FormControl>
        </Dialog>
      ) : null}
    </>
  );
}
function StepsDemo() {
  const [step, setStep] = useState(0);
  const close = () => setStep(0);
  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setStep(1)}>Open steps</Button>
      {step ? (
        <Dialog title="Add prompts" step={`Step ${step} of 2`} size="sm" onClose={close}
          footer={step === 1 ? <><Button size="sm" variant="outline" onClick={close}>Cancel</Button><Button size="sm" onClick={() => setStep(2)}>Next</Button></> : <><Button size="sm" variant="outline" onClick={() => setStep(1)}>Back</Button><Button size="sm" onClick={close}>Add prompts</Button></>}>
          <Text>{step === 1 ? 'Settings for every prompt.' : 'The prompts themselves.'}</Text>
        </Dialog>
      ) : null}
    </>
  );
}
function StackedDemo() {
  const [open, setOpen] = useState(0);
  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(1)}>Open first dialog</Button>
      {open ? <Dialog title="Add prompts" size="md" onClose={() => setOpen(0)} footer={<Button size="sm" onClick={() => setOpen(0)}>Done</Button>}><Button size="sm" variant="outline" leftIcon={<ButtonIcon name="AiGenerate" />} onClick={() => setOpen(2)}>Suggest with AI</Button></Dialog> : null}
      {open === 2 ? <Dialog title="Suggest prompts with AI" size="sm" onClose={() => setOpen(1)} footer={<Button size="sm" onClick={() => setOpen(1)}>Add 2 prompts</Button>}>Closing this goes back to the first dialog.</Dialog> : null}
    </>
  );
}
function ConfirmDemo() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  return (
    <>
      <Button size="sm" variant="outline" onClick={onOpen}>Open confirmation</Button>
      {isOpen ? <ConfirmDialog title="Delete 2 prompts?" cta="Delete 2" onConfirm={onClose} onClose={onClose}>Their scan results and triggers go too. This can't be undone.</ConfirmDialog> : null}
    </>
  );
}
function DrawerDemo() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  return (
    <>
      <Button size="sm" variant="outline" onClick={onOpen}>Open side panel</Button>
      <Drawer isOpen={isOpen} onClose={onClose}>
        <DrawerOverlay />
        <DrawerContent><DrawerHeader>OpenAI</DrawerHeader><DrawerCloseButton /><DrawerBody>The full answer goes here.</DrawerBody></DrawerContent>
      </Drawer>
    </>
  );
}
function ToastDemo() {
  const toast = useToast({ duration: 4000, isClosable: true });
  return (
    <HStack>
      <Button size="sm" variant="outline" onClick={() => toast({ title: 'Brand saved', status: 'success' })}>Show success</Button>
      <Button size="sm" variant="outline" onClick={() => toast({ title: 'This needs 8 credits and you have 6.', status: 'error' })}>Show error</Button>
    </HStack>
  );
}

function StatusDemo({ name, start }: { name: string; start: boolean }) {
  const [on, setOn] = useState(start);
  return (
    <Td cursor="pointer" _hover={{ bg: 'accent' }} onClick={(e) => { if (!(e.target as Element).closest('label')) setOn(!on); }}>
      <HStack spacing={2}><Switch size="sm" aria-label={`Active: ${name}`} isChecked={on} onChange={() => setOn(!on)} display="flex" /><Text>{on ? 'Active' : 'Inactive'}</Text></HStack>
    </Td>
  );
}

const TABLE_ROWS = [
  { name: 'Kestrel Bikes', shared: false, names: ['Kestrel', 'Kestrel Cycles'], on: true, named: '34%' },
  { name: 'Lumen Dental', shared: true, names: [], on: false, named: '22%' },
];

const VARIANTS = [
  { variant: 'solid', label: 'Main action, one per page' },
  { variant: 'outline', label: 'Other actions on a page or toolbar, and Cancel' },
  { variant: 'ghost', label: 'Inside table rows and the bulk actions bar' },
  { variant: 'destructive', label: 'Confirms a delete' },
  { variant: 'link', label: 'Small actions next to text' },
];

export const components: Entry[] = [
  {
    id: 'button', title: 'Button', keywords: 'cta action icon', source: theme('button'),
    about: 'The app uses the small size: 32px high with 14px text. Keep one solid button per page. The label is only the action, such as Scan. What it costs goes elsewhere.',
    examples: [
      {
        title: 'Styles', code: '<Button size="sm" leftIcon={<ButtonIcon name="Add" />}>Add brand</Button>',
        render: () => <Stack spacing={3}>{VARIANTS.map((v) => <HStack key={v.variant} spacing={4}><Box w="110px" flex="none"><Button size="sm" variant={v.variant}>{v.variant === 'destructive' ? 'Delete 2' : 'Add brand'}</Button></Box><Text color="muted-foreground">{v.label}</Text></HStack>)}</Stack>,
      },
      { title: 'States', render: () => <Wrap spacing={3}><Button size="sm">Default</Button><Button size="sm" data-hover>Hover</Button><Button size="sm" data-active>Pressed</Button><Button size="sm" isDisabled>Disabled</Button><Button size="sm" isLoading loadingText="Scanning">Scan</Button></Wrap> },
      { title: 'Icon only', note: 'The label shows on hover and is read out.', render: () => <HStack><IconTip label="Download" icon="Download" /><IconTip label="Retry" icon="Refresh" variant="ghost" /></HStack>, code: '<IconTip label="Download" icon="Download" variant="ghost" />' },
      {
        title: 'With a menu attached', render: () => <ButtonGroup isAttached size="sm"><Button leftIcon={<ButtonIcon name="Add" />}>Add prompt</Button><IconButton aria-label="More ways to add" icon={<ButtonIcon name="ChevronDown" />} borderLeft="1px solid" borderColor="primary-foreground" /></ButtonGroup>,
        code: '<ButtonGroup isAttached size="sm">…</ButtonGroup>',
      },
    ],
  },
  {
    id: 'link', title: 'Link', source: theme('link'), about: 'Links are underlined, so they never depend on colour. In tables (CellLink) the underline is faint until you point at the row.',
    examples: [{ title: 'Link', render: () => <Text>Read more in <Link href="#link">the guide</Link>.</Text>, code: '<Link as={RouterLink} to="/library">Library</Link>' }],
  },
  {
    id: 'fields', title: 'Fields', keywords: 'input select textarea form search error', source: theme('field'),
    about: 'Text fields, selects and text areas share one look: a clear outline, a ring on focus, and a red outline with an icon and message on errors.',
    examples: [
      { title: 'Text field', render: () => <FormControl isRequired maxW="320px"><FormLabel>Brand name</FormLabel><Input size="sm" placeholder="e.g. Kestrel Bikes" /><FormHelperText>As customers write it.</FormHelperText></FormControl>, code: '<FormControl isRequired>\n  <FormLabel>Brand name</FormLabel>\n  <Input size="sm" />\n</FormControl>' },
      { title: 'With an error', note: 'Keep the button clickable and say what is missing.', render: () => <Stack spacing={4} maxW="320px"><FormControl isInvalid><FormLabel>Brand name</FormLabel><Input size="sm" /><FieldError>Enter a brand name.</FieldError></FormControl><Pick error="Select a country." /></Stack>, code: '<FormControl isInvalid={…}>\n  <Input />\n  <FieldError>Enter a brand name.</FieldError>\n</FormControl>' },
      { title: 'Select', render: () => <Box maxW="320px"><Pick /></Box>, code: '<Picker label="Country" empty="Select country" options={COUNTRIES} value={value} onChange={setValue} />' },
      { title: 'Search', note: 'Search boxes have the same light outline as the buttons beside them, and an ink border on focus. All other fields have the darker outline and a focus ring.', render: () => <Search />, code: '<SearchField label="Search prompts" value={query} onChange={setQuery} />' },
      { title: 'Text area and disabled', render: () => <Stack spacing={4} maxW="320px"><Textarea aria-label="Description" placeholder="Goals, expertise, tone" /><Input size="sm" aria-label="Locked" value="Netherlands" isDisabled readOnly /></Stack> },
    ],
  },
  {
    id: 'checkbox', title: 'Checkbox and radio', source: theme('checkbox'), about: 'Checkboxes pick any number of things, radios pick one.',
    examples: [
      { title: 'Checkbox', render: () => <Stack spacing={3}><Checkbox>Not ticked</Checkbox><Checkbox defaultChecked>Ticked</Checkbox><Checkbox isIndeterminate>Some ticked</Checkbox><Checkbox isDisabled>Disabled</Checkbox></Stack>, code: '<Checkbox isChecked={on} onChange={toggle}>Kestrel Bikes</Checkbox>' },
      { title: 'Radio', render: () => <RadioGroup defaultValue="weekly"><Stack spacing={3}><Radio value="daily">Daily</Radio><Radio value="weekly">Weekly</Radio></Stack></RadioGroup>, code: '<RadioGroup value={value} onChange={setValue}><Radio value="weekly">Weekly</Radio></RadioGroup>' },
    ],
  },
  {
    id: 'switch', title: 'Switch', keywords: 'toggle active inactive', source: theme('switch'), about: 'For settings that apply at once. Always show the state as a word next to it.',
    examples: [
      { title: 'Small, for tables', render: () => <Stack spacing={3}><HStack><Switch size="sm" aria-label="Active" defaultChecked display="flex" /><Text>Active</Text></HStack><HStack><Switch size="sm" aria-label="Inactive" display="flex" /><Text>Inactive</Text></HStack></Stack>, code: '<Switch size="sm" aria-label="Active: Best e-bike shop" isChecked={on} onChange={toggle} />' },
      { title: 'Default, for settings', render: () => <HStack><Switch aria-label="Email me" defaultChecked display="flex" /><Text>Email me when a scan fails</Text></HStack>, code: '<Switch />' },
    ],
  },
  {
    id: 'label', title: 'Label', keywords: 'tag badge chip', source: theme('tag'), about: 'For lists of several items, and for anything Boostat assigns, such as a segment, a source or "Shared". Everything else, such as a country or a brand, stays plain text.',
    examples: [{ title: 'Labels', render: () => <Wrap spacing={2}><Tag size="xs">Behind</Tag><Tag size="xs" variant="outline">You</Tag><Tag size="sm"><TagLabel>Country: Belgium</TagLabel><TagCloseButton aria-label="Remove filter Country" /></Tag></Wrap>, code: '<Tag size="xs">Behind</Tag>' }],
  },
  {
    id: 'tabs', title: 'Tabs', keywords: 'segmented switcher', source: theme('tabs'), about: 'Line tabs move between parts of a page. The switcher changes how one part is shown.',
    examples: [
      { title: 'Line', render: () => <Tabs variant="line"><TabList><Tab>Overview</Tab><Tab>Prompt insights</Tab><Tab>Suggested prompts</Tab></TabList></Tabs>, code: "<PageTabs tabs={[{ label: 'Overview', content: <Overview /> }]} />" },
      { title: 'Switcher', render: () => <Tabs><TabList><Tab>By week</Tab><Tab>Cumulative</Tab><Tab>Table</Tab></TabList></Tabs>, code: '<Segmented label="View" value={view} options={options} onChange={setView} />' },
    ],
  },
  {
    id: 'table', title: 'Table', keywords: 'row header star menu', source: theme('table'), about: 'The header is 32px high without a background, and rows are 45px. Percentages and scores are right-aligned. On a phone, rows with actions become cards.',
    examples: [{
      title: 'Table', wide: true, code: '<TableBox cards>\n  <Table>\n    …<Td {...cell.title}><CellLink as={RouterLink} to={url}>{brand.name}</CellLink></Td>\n    …<Td {...cell.action}><RowMenu … /><IconTip … /></Td>\n  </Table>\n</TableBox>',
      note: 'Clicking anywhere in the title cell opens the row. Clicking anywhere in a cell with a switch flips it. All actions share the last column, with the star at the far right.',
      render: () => (
        <TableBox><Table><Thead><Tr><Th>Brand</Th><Th>Other names</Th><Th>Status</Th><Th isNumeric>Named</Th><Th w="1%"><VisuallyHidden>Actions</VisuallyHidden></Th></Tr></Thead>
          <Tbody>{TABLE_ROWS.map(({ name, shared, names, on, named }) => (
            <Tr key={name}>
              <Td {...cell.title}><HStack spacing={2}><CellLink href="#table">{name}</CellLink>{shared ? <Tag size="xs">Shared</Tag> : null}</HStack></Td>
              <Td>{names.length ? <Chips values={names} /> : <Dash />}</Td>
              <StatusDemo name={name} start={on} />
              <Td isNumeric>{named}</Td>
              <Td><HStack spacing={1} justify="flex-end">{shared ? null : <RowMenu label={name} items={[{ label: 'Edit brand', onClick: () => undefined }]} />}<IconTip label={`Star ${name}`} icon={shared ? 'StarFilled' : 'Star'} variant="ghost" /></HStack></Td>
            </Tr>
          ))}</Tbody></Table></TableBox>
      ),
    }],
  },
  {
    id: 'card', title: 'Card', source: theme('card'), about: 'A flat box with a thin line. For number cards, see Number cards under App patterns.',
    examples: [{ title: 'Card', render: () => <Card size="sm"><CardBody><Text>Named in most answers, but rarely first.</Text></CardBody></Card>, code: '<Card size="sm"><CardBody>…</CardBody></Card>' }],
  },
  {
    id: 'progress', title: 'Progress', source: theme('progress'), about: 'A share out of 100%. Print the number next to it.',
    examples: [{ title: 'Progress', render: () => <HStack spacing={3}><Progress aria-label="VeloStad Utrecht" value={46} size="sm" flex="1" /><Text>46%</Text></HStack>, code: '<Progress aria-label={name} value={46} size="sm" />' }],
  },
  {
    id: 'menu', title: 'Menu, popover and tooltip', source: theme('menu'), about: 'These open on top of the page. In dark mode they are lighter than the page, so their edges show.',
    examples: [
      { title: 'Menu with choices', live: true, render: () => <Menu><MenuButton as={Button} size="sm" variant="outline" rightIcon={<ButtonIcon name="ChevronDown" />}>Sort by</MenuButton><Portal><MenuList><MenuOptionGroup type="radio" defaultValue="Name">{['Name', 'Last run'].map((o) => <MenuItemOption key={o} value={o}>{o}</MenuItemOption>)}</MenuOptionGroup></MenuList></Portal></Menu> },
      { title: 'Menu', live: true, render: () => <Menu><MenuButton as={Button} size="sm" variant="outline" rightIcon={<ButtonIcon name="ChevronDown" />}>Open menu</MenuButton><Portal><MenuList><MenuItem>Edit</MenuItem><MenuItem>Delete</MenuItem></MenuList></Portal></Menu>, code: "<RowMenu label={brand.name} items={[{ label: 'Edit brand', onClick: edit }]} />" },
      { title: 'Popover', live: true, render: () => <Popover placement="bottom-start"><PopoverTrigger><Button size="sm" variant="outline">Open popover</Button></PopoverTrigger><Portal><PopoverContent aria-label="Scan credits"><PopoverBody>A credit pays for one scan of one prompt.</PopoverBody><PopoverFooter fontSize="xs" color="muted-foreground">6 left</PopoverFooter></PopoverContent></Portal></Popover> },
      { title: 'Tooltip', live: true, render: () => <Tooltip label="Shows on hover and focus"><Button size="sm" variant="outline">Hover me</Button></Tooltip>, code: '<Tooltip label="Back to Prompts">…</Tooltip>' },
    ],
  },
  {
    id: 'dialog', title: 'Dialog and side panel', keywords: 'modal drawer confirm', source: theme('modal'), about: 'Dialogs are for short tasks, side panels for reading next to the page. Titles use the serif, as on pages.',
    examples: [
      { title: 'Dialog', live: true, render: () => <DialogDemo />, code: '<Dialog title="Edit brand" size="sm" onClose={close} footer={…}>…</Dialog>' },
      { title: 'In steps', live: true, note: 'A count above the title, without a progress bar.', render: () => <StepsDemo />, code: '<Dialog title="Add prompts" step="Step 1 of 2" onClose={close} footer={…}>…</Dialog>' },
      { title: 'On top of another dialog', live: true, note: 'For a side task that fills in the first dialog. Make it smaller, and never open a third.', render: () => <StackedDemo /> },
      { title: 'Confirmation', live: true, note: 'For anything that can\'t be undone. Focus starts on Cancel. If something must be typed first, keep the button clickable and say what is missing.', render: () => <ConfirmDemo />, code: '<ConfirmDialog title="Delete 2 prompts?" cta="Delete 2" onConfirm={remove} onClose={close}>…</ConfirmDialog>' },
      { title: 'Side panel', live: true, render: () => <DrawerDemo />, code: '<Drawer isOpen={isOpen} onClose={close}>…</Drawer>' },
    ],
  },
  {
    id: 'message', title: 'Message', keywords: 'toast alert notification', source: 'src/design-system/components/useToast.tsx', about: 'Confirms an action or says why it failed. Bottom right on desktop, top on a phone.',
    examples: [{ title: 'Messages', live: true, render: () => <ToastDemo />, code: "notify('Brand saved');\nnotify('This needs 8 credits and you have 6.', 'error');" }],
  },
  {
    id: 'small', title: 'Small parts', keywords: 'avatar kbd breadcrumb divider list', about: 'Pieces that appear in one or two places.',
    examples: [
      { title: 'Breadcrumb', render: () => <Breadcrumb><BreadcrumbItem><BreadcrumbLink href="#small">Prompts</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem isCurrentPage><BreadcrumbLink>Best e-bike shop in Utrecht</BreadcrumbLink></BreadcrumbItem></Breadcrumb> },
      { title: 'Avatar, key and line', render: () => <HStack spacing={4} h="40px"><Avatar name="Kestrel Bikes" size="md" /><Divider orientation="vertical" /><Kbd>⌘K</Kbd></HStack> },
      { title: 'List', render: () => <UnorderedList><ListItem>You lead on service and leasing prompts.</ListItem><ListItem>Gemini rarely names you.</ListItem></UnorderedList> },
    ],
  },
];
