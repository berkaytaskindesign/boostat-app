import { useEffect, useRef, useState } from 'react';
import { Box, Grid, Heading, Stack, Text, useMediaQuery } from '@ds';
import { Frame } from './AnswerCard';
import { PRODUCT_STEPS as STEPS, type Step } from './productSteps';
import { Wide } from './parts';

const HEADER = 64;
const SCREEN = `calc(100vh - ${HEADER}px)`;
const FRAME = 440;
const LAST = STEPS.length - 1;
const between = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const Count = ({ i }: { i: number }) => <Text fontFamily="serif" fontSize="xl" color="muted-foreground">{i + 1} of {STEPS.length}</Text>;

/** Text and view of one step, together. Also what the scroll story turns into on a small or low screen. */
const Inline = ({ step, i }: { step: Step; i: number }) => (
  <Stack spacing={4} minW={0}>
    <Count i={i} />
    <Heading size={{ base: 'xl', md: '2xl' }} sx={{ textWrap: 'balance' }}>{step.title}</Heading>
    <Text fontSize="md" color="muted-foreground" maxW="560px">{step.text}</Text>
    <Frame caption={step.caption} mt={4}>{step.view}</Frame>
  </Stack>
);

/** All views in one and the same spot. They stay mounted, so a choice made in one is still there on the way back. */
const Views = ({ active }: { active: number }) => (
  <Grid>
    {/* An empty frame behind them keeps the outline steady while two views fade into each other. */}
    <Frame caption={'\u00a0'} aria-hidden gridArea="1 / 1" h={`${FRAME}px`}>{null}</Frame>
    {STEPS.map(({ title, caption, view }, i) => (
      <Frame key={title} caption={caption} role="group" aria-label={title} gridArea="1 / 1" h={`${FRAME}px`} opacity={i === active ? 1 : 0} visibility={i === active ? 'visible' : 'hidden'} zIndex={i === active ? 1 : 0}
        transition="opacity 0.8s ease-in-out, visibility 0.8s" sx={{ '@media (prefers-reduced-motion: reduce)': { transition: 'none' } }}>{view}</Frame>
    ))}
  </Grid>
);

/** How far you scroll per step, and how far the text moves meanwhile. It rests beside the view for part of the way. */
const SCROLL = 900;
const MOVE = 300;

/** The product, step by step. The whole section stays pinned. Scrolling moves the text through a window beside the view, and the view fades to the one that belongs to it. */
export function Product() {
  const [pinned] = useMediaQuery('(min-width: 62em) and (min-height: 600px)', { ssr: false });
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const texts = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pinned) return;
    const update = () => {
      if (!track.current || !texts.current) return;
      const at = between((HEADER - track.current.getBoundingClientRect().top) / SCROLL, 0, LAST);
      const step = Math.floor(at);
      const moved = between((at - step - 0.2) / 0.6, 0, 1);
      const position = step + moved * moved * (3 - 2 * moved);
      texts.current.style.transform = `translateY(${-position * MOVE}px)`;
      setActive(Math.round(position));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [pinned]);
  const story = pinned ? (
    <Box ref={track} h={`calc(${SCREEN} + ${LAST * SCROLL}px)`}>
      <Grid position="sticky" top={`${HEADER}px`} h={SCREEN} templateColumns="minmax(0, 2fr) minmax(0, 3fr)" columnGap={16} alignItems="center">
        {/* The text fades out at the top and bottom of its window. */}
        <Box h={`${FRAME}px`} overflow="hidden" sx={{ maskImage: 'linear-gradient(transparent, black 25%, black 75%, transparent)' }}>
          <Box ref={texts} pt={`${(FRAME - MOVE) / 2}px`} willChange="transform">
            {STEPS.map(({ title, text }, i) => (
              <Stack key={title} h={`${MOVE}px`} spacing={4} justify="center">
                <Count i={i} />
                <Heading size="2xl" color={i === active ? 'foreground' : 'muted-foreground'} transition="color 0.8s" sx={{ textWrap: 'balance' }}>{title}</Heading>
                <Text fontSize="md" color="muted-foreground">{text}</Text>
              </Stack>
            ))}
          </Box>
        </Box>
        <Views active={active} />
      </Grid>
    </Box>
  ) : <Stack spacing={16}>{STEPS.map((s, i) => <Inline key={s.title} step={s} i={i} />)}</Stack>;
  return (
    <Box borderTop="1px solid" borderColor="border">
      <Wide as="section" id="product" py={pinned ? 0 : { base: 12, md: 20 }}>{story}</Wide>
    </Box>
  );
}
