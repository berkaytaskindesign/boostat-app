import { useState, type ReactNode } from 'react';
import {
  Box, Button, Checkbox, Flex, FormControl, FormLabel, Grid, HStack, Icon, Icons, Input, SimpleGrid, Stack, Tag, TagCloseButton, TagLabel, Text, Tooltip, VisuallyHidden, Wrap,
} from '@ds';
import type { BrandContext } from '../layout/BrandLayout';
import { aiSuggestions, importFile, seoSuggestions } from '../data/brandResults';
import { COUNTRIES, LANGUAGES } from '../data/sample';
import { isMeaningful, plural, useStore, type PromptDraft } from '../state/store';
import { ButtonIcon, Dialog, FieldError, IconTip, Picker } from '../ui';

export type AddSource = 'ai' | 'seo' | 'import';
type Step = 1 | 2;
type Settings = Omit<PromptDraft, 'text'>;
type Props = { brand: BrandContext; source: AddSource; onClose: () => void };

const TITLES: Record<AddSource, string> = { ai: 'Add prompts', seo: 'Convert SEO keywords', import: 'Import prompts from Excel' };
const NOT_A_QUESTION = 'Not a question. It will likely be marked Not meaningful and not scanned.';
const PER_ROUND = 5;

export function AddPromptsDialog(props: Props) {
  return props.source === 'import' ? <ImportDialog {...props} /> : <WriteDialog {...props} />;
}

function useAdd({ brand, onClose }: Props) {
  const { addPrompts, notify, credits } = useStore();
  return {
    cost: (n: number) => (n ? `Uses ${plural(n, 'credit')} · you have ${credits}${n > credits ? `. Only ${credits} can be scanned now.` : ''}` : `Uses 1 credit per prompt · you have ${credits}`),
    add: (drafts: PromptDraft[]) => {
      if (!drafts.length) return;
      addPrompts(brand.brand.id, drafts);
      notify(`${plural(drafts.length, 'prompt')} added.${credits ? ' Scanning now.' : ' Not scanned: no credits left.'}`);
      onClose();
    },
  };
}

function Footer({ cost, children }: { cost: string; children: ReactNode }) {
  return <Flex w="full" align="center" justify="space-between" gap={4} wrap="wrap"><Text fontSize="xs" color="muted-foreground">{cost}</Text><HStack>{children}</HStack></Flex>;
}

/** Two steps: settings that apply to every prompt, then the prompts themselves. */
function WriteDialog(props: Props) {
  const { brand, source, onClose } = props;
  const { add, cost } = useAdd(props);
  const [step, setStep] = useState<Step>(1);
  const [settings, setSettings] = useState<Settings>({ country: '', language: '', persona: '', tag: '' });
  const [list, setList] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [aiOpen, setAiOpen] = useState(false);
  const [ai, setAi] = useState<AiRequest>({ industry: '', audience: '', round: 0 });
  const [generated, setGenerated] = useState(false);
  const [tried, setTried] = useState<'settings' | 'prompts' | null>(null);

  const ready = Boolean(settings.country && settings.language);
  const seo = source === 'seo';
  const texts = [...new Set(list.map((t) => t.trim()).filter(Boolean))];
  const toggle = (text: string) => setList(list.includes(text) ? list.filter((t) => t !== text) : [text, ...list]);
  const addDraft = () => {
    const text = draft.trim();
    if (text && !list.includes(text)) setList([text, ...list]);
    setDraft('');
  };
  const set = (key: keyof Settings) => (value: string) => setSettings({ ...settings, [key]: value });

  const goTo = (next: Step) => {
    if (next === 2 && !ready) { setTried('settings'); return; }
    setTried(null);
    setStep(next);
  };
  const submit = () => {
    if (!texts.length) setTried('prompts');
    add(texts.map((text) => ({ ...settings, text })));
  };

  const lockNote = generated ? <Text mt={1} fontSize="xs" color="muted-foreground">Locked: suggestions were generated for it.</Text> : null;
  const settingsFields = (
    <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
      <Picker label="Country" empty="Select country" options={COUNTRIES} value={settings.country} onChange={set('country')} isRequired isDisabled={generated} helper={lockNote} error={tried && !settings.country ? 'Select a country.' : undefined} />
      <Picker label="Language" empty="Select language" options={LANGUAGES} value={settings.language} onChange={set('language')} isRequired isDisabled={generated} helper={lockNote} error={tried && !settings.language ? 'Select a language.' : undefined} />
      <Picker label="Persona" empty="None" options={brand.personas} value={settings.persona} onChange={set('persona')} />
      <Picker label="Tag" empty="None" options={brand.tags} value={settings.tag} onChange={set('tag')} />
    </SimpleGrid>
  );
  const promptFields = (
    <Grid templateColumns={{ base: '1fr', md: seo ? '1fr 1fr' : '1fr' }} gap={6} minH="320px" alignItems="start">
      <Stack spacing={3} minW={0}>
        <Flex align="center" justify="space-between" minH="32px">
          <Text>Prompts</Text>
          {source === 'ai' ? <Button size="sm" variant="outline" leftIcon={<ButtonIcon name="AiGenerate" />} onClick={() => setAiOpen(true)}>Suggest with AI</Button> : null}
        </Flex>
        <FormControl as="form" isInvalid={tried === 'prompts' && !texts.length} onSubmit={(e) => { e.preventDefault(); addDraft(); }}>
          <HStack>
            <Input size="sm" aria-label="New prompt" placeholder="Type a prompt" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <IconTip label="Add to prompts" icon="Add" type="submit" />
          </HStack>
          <FieldError>Add at least one prompt.</FieldError>
        </FormControl>
        {list.map((text, i) => (
          <Flex key={i} align="center" gap={2}>
            <Input size="sm" aria-label={`Prompt ${i + 1}`} value={text} onChange={(e) => setList(list.map((t, k) => (k === i ? e.target.value : t)))} />
            {isMeaningful(text) ? null : <Tooltip label={NOT_A_QUESTION}><Box tabIndex={0} aria-label={NOT_A_QUESTION} display="flex"><Icon as={Icons.Warning} boxSize="icon-sm" /></Box></Tooltip>}
            <IconTip label="Remove" icon="Close" variant="ghost" onClick={() => setList(list.filter((_, k) => k !== i))} />
          </Flex>
        ))}
        {list.length ? null : <Text color="muted-foreground" py={6} textAlign="center">No prompts yet. Type one or {seo ? 'add a suggestion' : 'let AI suggest some'}.</Text>}
      </Stack>
      {seo ? <Box minW={0} order={{ md: -1 }}><SeoSuggestions list={list} onToggle={toggle} onGenerate={() => setGenerated(true)} /></Box> : null}
    </Grid>
  );
  const stepBody = step === 1 ? (
      <>
        {settingsFields}
        <Text fontSize="xs" color="muted-foreground">These apply to every prompt you add in the next step.</Text>
      </>
    ) : (
      <>
        <Flex align="center" justify="space-between" gap={2} px={3} py={1} bg="accent">
          <Text>{[settings.country, settings.language, settings.persona || 'No persona', settings.tag || 'No tag'].join(' · ')}</Text>
          <Button size="sm" variant="ghost" onClick={() => goTo(1)}>Edit</Button>
        </Flex>
        {promptFields}
      </>
    );

  return (
    <>
      <Dialog size={seo && step === 2 ? 'xl' : 'lg'} onClose={onClose}
        title={TITLES[source]} step={`Step ${step} of 2`}
        footer={step === 2 ? (
          <Footer cost={cost(texts.length)}>
            <Button key="back" size="sm" variant="outline" onClick={() => goTo(1)}>Back</Button>
            <Button key="add" size="sm" onClick={submit}>{texts.length ? `Add ${plural(texts.length, 'prompt')}` : 'Add prompts'}</Button>
          </Footer>
        ) : (
          <HStack>
            <Button key="cancel" size="sm" variant="outline" onClick={onClose}>Cancel</Button>
            <Button key="next" size="sm" onClick={() => goTo(2)}>Next</Button>
          </HStack>
        )}>
        <Stack spacing={4}>{stepBody}</Stack>
      </Dialog>
      {/* Beside the first dialog, not inside it, so its form can't submit the one below. */}
      {aiOpen ? (
        <AiDialog brandId={brand.brand.id} list={list} request={ai} onRequest={(next) => { setAi(next); setGenerated(true); }} onClose={() => setAiOpen(false)}
          onAdd={(picked) => { setList([...picked, ...list]); setAiOpen(false); }} />
      ) : null}
    </>
  );
}

type SuggestProps = { list: string[]; onToggle: (text: string) => void; onGenerate: () => void };

type AiRequest = { industry: string; audience: string; round: number };

/** Opens on top of Add prompts. The request lives there, so suggestions are still here when this is opened again. */
function AiDialog({ brandId, list, request, onRequest, onAdd, onClose }: {
  brandId: string; list: string[]; request: AiRequest; onRequest: (request: AiRequest) => void; onAdd: (picked: string[]) => void; onClose: () => void;
}) {
  const [industry, setIndustry] = useState(request.industry);
  const [audience, setAudience] = useState(request.audience);
  const [picked, setPicked] = useState<string[]>([]);
  const [tried, setTried] = useState<'generate' | 'add' | null>(null);
  const { round } = request;
  const suggestions = aiSuggestions(brandId, request.industry, request.audience);
  const start = ((round - 1) * PER_ROUND) % suggestions.length;
  const shown = round ? suggestions.slice(start, start + PER_ROUND) : [];
  // Prompts picked in an earlier round stay in view, so the count in the button always matches what you see.
  const texts = [...picked.filter((t) => !shown.includes(t)), ...shown];
  const generate = () => {
    const ready = Boolean(industry.trim() && audience.trim());
    setTried(ready ? null : 'generate');
    if (ready) onRequest({ industry, audience, round: round + 1 });
  };
  return (
    <Dialog title="Suggest prompts with AI" size="md" onClose={onClose}
      footer={
        <>
          <Button size="sm" variant="outline" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={() => { if (picked.length) onAdd(picked); else if (round) setTried('add'); else generate(); }}>
            {picked.length ? `Add ${plural(picked.length, 'prompt')}` : round ? 'Add prompts' : 'Generate prompts'}
          </Button>
        </>
      }>
      <Stack spacing={4}>
        <Stack as="form" spacing={4} noValidate onSubmit={(e) => { e.preventDefault(); generate(); }}>
          <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
            <FormControl isRequired isInvalid={tried === 'generate' && !industry.trim()}>
              <FormLabel>Industry</FormLabel><Input size="sm" placeholder="e.g. Bike shops" value={industry} onChange={(e) => setIndustry(e.target.value)} /><FieldError>Enter an industry.</FieldError>
            </FormControl>
            <FormControl isRequired isInvalid={tried === 'generate' && !audience.trim()}>
              <FormLabel>Target audience</FormLabel><Input size="sm" placeholder="e.g. Commuters" value={audience} onChange={(e) => setAudience(e.target.value)} /><FieldError>Enter a target audience.</FieldError>
            </FormControl>
          </SimpleGrid>
          {/* Enter in a field needs a submit button, also before the first round. */}
          <Button type="submit" size="sm" variant="outline" alignSelf="flex-start" leftIcon={<ButtonIcon name="Refresh" />} display={round ? undefined : 'none'}>Suggest 5 others</Button>
        </Stack>
        {round ? (
          <FormControl as="fieldset" isInvalid={tried === 'add' && !picked.length}>
            <VisuallyHidden as="legend">Suggested prompts</VisuallyHidden>
            <Stack spacing={0} borderTop="1px solid" borderColor="border">
              {texts.map((text) => {
                const added = list.includes(text);
                return (
                  <Checkbox key={text} py={3} borderBottom="1px solid" borderColor="border" isInvalid={false} isDisabled={added} isChecked={added || picked.includes(text)}
                    onChange={() => setPicked(picked.includes(text) ? picked.filter((t) => t !== text) : [...picked, text])}>
                    {text}{added ? ' (already added)' : ''}
                  </Checkbox>
                );
              })}
            </Stack>
            <FieldError>Tick at least one prompt.</FieldError>
          </FormControl>
        ) : <Text fontSize="xs" color="muted-foreground">AI writes 5 prompts at a time. You choose which ones to add.</Text>}
      </Stack>
    </Dialog>
  );
}

function SeoSuggestions({ list, onToggle, onGenerate }: SuggestProps) {
  const [keywords, setKeywords] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [used, setUsed] = useState<string[] | null>(null);
  const addKeyword = () => {
    const k = draft.trim().toLowerCase();
    if (k && !keywords.includes(k)) setKeywords([...keywords, k]);
    setDraft('');
  };
  const matches = seoSuggestions(used ?? []);
  return (
    <Stack spacing={3}>
      <Text minH="32px" lineHeight="32px">Keywords</Text>
      <HStack as="form" onSubmit={(e) => { e.preventDefault(); addKeyword(); }}>
        <Input size="sm" aria-label="Keyword" placeholder="Type a keyword and press Enter" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <IconTip label="Add keyword" icon="Add" type="submit" />
      </HStack>
      {keywords.length ? <Wrap spacing={1}>{keywords.map((k) => <Tag key={k} size="sm"><TagLabel>{k}</TagLabel><TagCloseButton aria-label={`Remove keyword ${k}`} onClick={() => setKeywords(keywords.filter((x) => x !== k))} /></Tag>)}</Wrap> : null}
      <Tooltip label="Add a keyword first" isDisabled={keywords.length > 0}>
        <Box alignSelf="flex-start"><Button size="sm" isDisabled={!keywords.length} onClick={() => { setUsed(keywords); onGenerate(); }}>Generate prompts</Button></Box>
      </Tooltip>
      {matches.map(([text, keyword, volume]) => (
        <Suggestion key={text} text={text} meta={`From "${keyword}" · People also ask · ${volume} searches a month`} added={list.includes(text)} onToggle={onToggle} />
      ))}
    </Stack>
  );
}

function Suggestion({ text, meta, added, onToggle }: { text: string; meta?: string; added: boolean; onToggle: (text: string) => void }) {
  return (
    <Flex align="center" justify="space-between" gap={3} pb={2} borderBottom="1px solid" borderColor="border" color={added ? 'muted-foreground' : undefined}>
      <Stack spacing={1}><Text>{text}</Text>{meta ? <Text fontSize="xs" color="muted-foreground">{meta}</Text> : null}</Stack>
      <IconTip label={added ? 'Remove from prompts' : 'Add to prompts'} icon={added ? 'Check' : 'Add'} aria-pressed={added} onClick={() => onToggle(text)} />
    </Flex>
  );
}

function ImportDialog(props: Props) {
  const { add, cost } = useAdd(props);
  const { notify } = useStore();
  const [picked, setPicked] = useState(false);
  const rows = picked ? importFile(props.brand.brand.id, props.brand.personas, props.brand.tags) : [];
  const keywordRows = rows.filter(([text]) => !isMeaningful(text)).length;
  return (
    <Dialog title={TITLES.import} size="lg" onClose={props.onClose}
      footer={
        <Footer cost={cost(rows.length)}>
          <Button size="sm" variant="outline" onClick={props.onClose}>Cancel</Button>
          <Button size="sm" isDisabled={!picked} onClick={() => add(rows.map(([text, country, language, persona, tag]) => ({ text, country, language, persona, tag })))}>{picked ? `Import ${plural(rows.length, 'prompt')}` : 'Import prompts'}</Button>
        </Footer>
      }>
      {picked ? (
        <Stack spacing={3}>
          <Flex align="center" gap={3} p={3} border="1px solid" borderColor="border">
            <Icon as={Icons.Document} boxSize="icon-md" aria-hidden />
            <Stack spacing={0} flex="1"><Text>{props.brand.brand.id}-prompts.xlsx</Text><Text fontSize="xs" color="muted-foreground">{rows.length} rows read · 24 KB</Text></Stack>
            <IconTip label="Remove file" icon="Close" variant="ghost" onClick={() => setPicked(false)} />
          </Flex>
          {keywordRows ? <HStack fontSize="xs"><Icon as={Icons.Warning} boxSize="icon-sm" aria-hidden /><Text>{keywordRows} keyword-style row. Write it as a question.</Text></HStack> : null}
          {rows.map(([text, country, language, persona, tag]) => (
            <Stack key={text} spacing={1} pb={2} borderBottom="1px solid" borderColor="border">
              <HStack>{isMeaningful(text) ? null : <Icon as={Icons.Warning} boxSize="icon-sm" aria-label={NOT_A_QUESTION} />}<Text>{text}</Text></HStack>
              <Text fontSize="xs" color="muted-foreground">{[country, language, persona ? `Persona: ${persona}` : 'No persona', tag ? `Tag: ${tag}` : 'No tag'].join(' · ')}</Text>
            </Stack>
          ))}
          <Text fontSize="xs" color="muted-foreground">Rows are imported as they are in the file. To change a persona or tag, edit the file and upload it again, or edit the prompts after importing.</Text>
        </Stack>
      ) : (
        <Stack spacing={4}>
          <Flex direction="column" align="center" gap={3} py={12} border="1px dashed" borderColor="border">
            <Icon as={Icons.DocumentAttachment} boxSize="icon-lg" aria-hidden />
            <Text>Drag and drop your file here</Text>
            <Text fontSize="xs" color="muted-foreground">.xlsx or .csv, up to 100 prompts</Text>
            <Button size="sm" variant="outline" onClick={() => setPicked(true)}>Choose sample file</Button>
          </Flex>
          <Text fontSize="xs" color="muted-foreground">
            The first row must have the headers Country, Language, Prompt, Persona, Tag. Country, Language and Prompt are required. Persona and Tag must match ones you already created.
          </Text>
          <Button size="sm" variant="outline" alignSelf="flex-start" leftIcon={<ButtonIcon name="Download" />} onClick={() => notify('Template download started (sample only)')}>Download template</Button>
        </Stack>
      )}
    </Dialog>
  );
}
