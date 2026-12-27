import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Box, Flex, HStack, Progress, Stack, Tag, Text, Tooltip, VisuallyHidden, type ProgressProps } from '@ds';

const FOREGROUND = 'var(--chakra-colors-foreground)';
const BACKGROUND = 'var(--chakra-colors-background)';
// The middle shade shows more colour in a thin line than the strongest one.
const LINE = 'var(--chakra-colors-chart-2)';
const TINT = 'var(--chakra-colors-chart-tint)';

/** `sentiment` when the parts are good, neutral and bad. `plain` for everything else. */
export type ChartKind = 'sentiment' | 'plain';
const SHADES = { sentiment: ['chart-positive', 'chart-neutral', 'chart-negative'], plain: ['chart-1', 'chart-2', 'chart-3'] };
/** Colour token of one part, best or strongest first. Two parts use the two ends, so they are furthest apart. */
const shade = (i: number, total: number, kind: ChartKind = 'plain') => SHADES[kind][total === 2 && i === 1 ? 2 : i];
const BORDER = 'var(--chakra-colors-border)';

export type TrendPoint = { date: string; value: number | null };

const time = (date: string) => Date.parse(`${date}, 2026`);
const PAD = { top: 28, right: 6, bottom: 28, left: 36 };

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/**
 * One line over time. `ticks` sets the scale: the first tick sits at the bottom and the last at the top,
 * so a descending list puts the best position (1) on top. A null value leaves a gap, in the line and in the tint under it.
 */
export function LineChart({ title, value, badge, points, ticks, format = String, note, height = 220 }: {
  title: string; value?: string; badge?: string; points: TrendPoint[]; ticks: number[]; format?: (v: number) => string; note?: string; height?: number;
}) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState<number | null>(null);

  const [bottom, top] = [ticks[0], ticks[ticks.length - 1]];
  const [start, end] = [time(points[0].date), time(points[points.length - 1].date)];
  const plotRight = Math.max(PAD.left, width - PAD.right);
  const x = (p: TrendPoint) => PAD.left + ((time(p.date) - start) / (end - start || 1)) * (plotRight - PAD.left);
  const y = (v: number) => PAD.top + ((v - top) / (bottom - top)) * (height - PAD.top - PAD.bottom);

  const known = points.filter((p): p is { date: string; value: number } => p.value !== null);
  const last = known[known.length - 1];
  const path = points.map((p, i) => (
    p.value === null ? '' : `${i > 0 && points[i - 1].value !== null ? 'L' : 'M'}${x(p)} ${y(p.value)}`
  )).join('');
  /** The same line, closed along the bottom of the chart. Each stretch between gaps is its own shape. */
  const area = points.reduce<TrendPoint[][]>((runs, p, i) => {
    if (p.value === null) return runs;
    if (i === 0 || points[i - 1].value === null) return [...runs, [p]];
    return [...runs.slice(0, -1), [...runs[runs.length - 1], p]];
  }, []).filter((run) => run.length > 1).map((run) => (
    `M${x(run[0])} ${y(bottom)}${run.map((p) => `L${x(p)} ${y(p.value ?? bottom)}`).join('')}L${x(run[run.length - 1])} ${y(bottom)}Z`
  )).join('');
  const dots = points.length < 8 ? known : last ? [last] : [];
  const labelled = new Set([0, 1 / 3, 2 / 3, 1].map((f) => Math.round(f * (points.length - 1))));
  const current = active === null ? null : points[active];

  const onPointer = (e: PointerEvent<SVGSVGElement>) => {
    const at = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setActive(points.reduce((best, p, i) => (Math.abs(x(p) - at) < Math.abs(x(points[best]) - at) ? i : best), 0));
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setActive(Math.max(0, Math.min(points.length - 1, (active ?? points.length - 1) + step)));
  };

  return (
    <Stack spacing={2} minW={0}>
      <Flex justify="space-between" align="baseline" gap={2}>
        <Text>{title}</Text>
        {value ? <Text fontFamily="serif" fontSize="xl">{value}</Text> : null}
        {badge ? <Tag size="xs">{badge}</Tag> : null}
      </Flex>
      <Box ref={ref} position="relative" h={`${height}px`}>
        {width ? (
          <Box as="svg" width={width} height={height} display="block" role="img" tabIndex={0} sx={{ touchAction: 'pan-y' }}
            aria-label={last ? `${title}: line chart, ${format(known[0].value)} on ${known[0].date} to ${format(last.value)} on ${last.date}. Use the arrow keys to read each point.` : `${title}: no data`}
            _focusVisible={{ boxShadow: 'outline', outline: 'none' }}
            onPointerMove={onPointer} onPointerDown={onPointer} onPointerLeave={() => setActive(null)}
            onFocus={(e: React.FocusEvent) => { if (e.currentTarget.matches(':focus-visible')) setActive(points.length - 1); }} onBlur={() => setActive(null)} onKeyDown={onKey}>
            <path d={area} fill={TINT} />
            <g fontSize="12" fill="var(--chakra-colors-muted-foreground)">
              {ticks.map((t) => (
                <g key={t}>
                  <line x1={PAD.left} x2={plotRight} y1={y(t)} y2={y(t)} stroke={BORDER} />
                  <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end">{t}</text>
                </g>
              ))}
              {points.map((p, i) => (labelled.has(i) ? (
                <text key={p.date} x={x(p)} y={height - 8} textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}>{p.date}</text>
              ) : null))}
            </g>
            {current ? <line x1={x(current)} x2={x(current)} y1={PAD.top} y2={height - PAD.bottom} stroke="var(--chakra-colors-muted-foreground)" /> : null}
            <path d={path} fill="none" stroke={LINE} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {dots.map((p) => <circle key={p.date} cx={x(p)} cy={y(p.value)} r="4" fill={LINE} stroke={BACKGROUND} strokeWidth="2" />)}
            {current && current.value !== null ? <circle cx={x(current)} cy={y(current.value)} r="5" fill={LINE} stroke={BACKGROUND} strokeWidth="2" /> : null}
            {last ? <text x={x(last) + 4} y={y(last.value) - 12} textAnchor="end" fontSize="12" fill={FOREGROUND} stroke={BACKGROUND} strokeWidth="4" paintOrder="stroke">{format(last.value)}</text> : null}
          </Box>
        ) : null}
        {last ? null : <Flex position="absolute" inset={0} align="center" justify="center" pointerEvents="none"><Text bg="background" px={2} color="muted-foreground">Not mentioned in any scan</Text></Flex>}
        {current ? (
          <Box position="absolute" top={0} left={`${x(current)}px`} pointerEvents="none" aria-live="polite" px={2} py={1} bg="foreground" color="background" boxShadow="overlay" whiteSpace="nowrap"
            transform={x(current) > width / 2 ? 'translateX(calc(-100% - 10px))' : 'translateX(10px)'}>
            <Text>{current.value === null ? 'Not mentioned' : format(current.value)}</Text>
            <Text fontSize="xs" opacity={0.8}>{current.date}</Text>
          </Box>
        ) : null}
      </Box>
      {note ? <Text fontSize="xs" color="muted-foreground">{note}</Text> : null}
      <VisuallyHidden>
        <table>
          <caption>{title}</caption>
          <tbody>{points.map((p) => <tr key={p.date}><th scope="row">{p.date}</th><td>{p.value === null ? 'Not mentioned' : format(p.value)}</td></tr>)}</tbody>
        </table>
      </VisuallyHidden>
    </Stack>
  );
}

function Readout({ heading, labels, values }: { heading: string; labels: string[]; values: number[] }) {
  return (
    <Stack spacing={1} py={1}>
      <Text>{heading}</Text>
      {labels.map((l, i) => <Flex key={l} gap={3} justify="space-between"><Text opacity={0.8}>{l}</Text><Text>{values[i]}%</Text></Flex>)}
    </Stack>
  );
}
const describe = (labels: string[], values: number[]) => labels.map((l, i) => `${l} ${values[i]}%`).join(', ');

/** Parts of 100% per period. The first label sits on the baseline, so its change over time is the easiest to read. */
export function StackedColumns({ kind, labels, columns, height = 280 }: { kind?: ChartKind; labels: string[]; columns: { label: string; detail: string; values: number[] }[]; height?: number }) {
  return (
    <Flex>
      <Box position="relative" w="44px" h={`${height}px`} flex="none" fontSize="xs" color="muted-foreground" aria-hidden>
        {[0, 50, 100].map((t) => <Text key={t} position="absolute" right={2} bottom={`${t}%`} transform="translateY(50%)">{t}%</Text>)}
      </Box>
      <Box flex="1" minW={0}>
        <Box position="relative" h={`${height}px`}>
          {[0, 50, 100].map((t) => <Box key={t} position="absolute" insetX={0} bottom={`${t}%`} borderBottom="1px solid" borderColor="border" />)}
          <Flex position="absolute" inset={0}>
            {columns.map((c) => (
              <Tooltip key={c.label} label={<Readout heading={c.detail} labels={labels} values={c.values} />} placement="top">
                <Flex flex="1" justify="center" role="img" tabIndex={0} aria-label={`${c.detail}: ${describe(labels, c.values)}`} _hover={{ bg: 'accent' }} _focusVisible={{ boxShadow: 'outline', outline: 'none' }}>
                  <Flex w="24px" h="full" direction="column-reverse" gap="2px" bg="background">
                    {c.values.map((v, i) => <Box key={labels[i]} flex={`${v} 0 0`} bg={shade(i, labels.length, kind)} />)}
                  </Flex>
                </Flex>
              </Tooltip>
            ))}
          </Flex>
        </Box>
        <Flex mt={2} fontSize="xs" color="muted-foreground" aria-hidden>{columns.map((c) => <Text key={c.label} flex="1" textAlign="center">{c.label}</Text>)}</Flex>
      </Box>
    </Flex>
  );
}

/** One whole split into parts, with each share printed inside its block. */
export function SegmentedBar({ kind, labels, values, detail }: { kind?: ChartKind; labels: string[]; values: number[]; detail: string }) {
  return (
    <Flex h="28px" gap="2px" role="group" aria-label={detail}>
      {values.map((v, i) => (
        <Tooltip key={labels[i]} label={`${labels[i]} ${v}%`}>
          <Flex flex={`${v} 0 0`} minW={0} align="center" px={v >= 10 ? 2 : 0} role="img" tabIndex={0} aria-label={`${labels[i]} ${v}%`} bg={shade(i, labels.length, kind)}
            color={`${shade(i, labels.length, kind)}-foreground`} fontSize="xs" _focusVisible={{ boxShadow: 'outline', outline: 'none' }}>
            {v >= 10 ? `${v}%` : null}
          </Flex>
        </Tooltip>
      ))}
    </Flex>
  );
}

/** Pass `values` with a SegmentedBar: shares too small to print in their block are named here. */
export function Legend({ kind, labels, values }: { kind?: ChartKind; labels: string[]; values?: number[] }): ReactNode {
  return (
    <HStack as="ul" listStyleType="none" spacing={6} fontSize="xs" color="muted-foreground" flexWrap="wrap">
      {labels.map((l, i) => <HStack as="li" key={l} spacing={2}><Box boxSize="10px" bg={shade(i, labels.length, kind)} aria-hidden /><Text as="span">{l}{values && values[i] < 10 ? ` ${values[i]}%` : null}</Text></HStack>)}
    </HStack>
  );
}

/** One share of 100%. Set `quiet` on the bars that are only there to compare with. */
export function ShareBar({ quiet, kind, ...props }: { quiet?: boolean; kind?: ChartKind } & Pick<ProgressProps, 'aria-label' | 'value' | 'order' | 'gridColumn'>) {
  return <Progress size="sm" sx={{ '& > div': { bg: shade(quiet ? 2 : 0, 3, kind) } }} {...props} />;
}
