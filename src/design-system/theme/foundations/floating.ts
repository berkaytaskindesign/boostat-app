/**
 * Dark mode has no visible shadow, so anything that floats (dialog, side panel, menu, popover, toast) is one step
 * lighter than the page. Highlights and lines inside it move up with it, so they still show.
 */
export const floatingDark = {
  '--chakra-colors-accent': 'hsl(0, 0%, 17%)',
  '--chakra-colors-muted': 'hsl(0, 0%, 20%)',
  '--chakra-colors-border': 'hsl(0, 0%, 24%)',
  '--chakra-colors-track': 'hsl(0, 0%, 28%)',
  '--chakra-colors-segment': 'hsl(0, 0%, 28%)',
};
