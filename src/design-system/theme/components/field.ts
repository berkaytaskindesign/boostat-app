import type { SystemStyleObject } from '@chakra-ui/react';

const autofill: SystemStyleObject = {
  '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus, &:-webkit-autofill:active': {
    bg: 'transparent',
    backgroundImage: 'none',
    boxShadow: 'none',
    WebkitTextFillColor: 'var(--chakra-colors-foreground)',
  },
};

export const fieldBase: SystemStyleObject = {
  width: '100%',
  color: 'foreground',
  borderRadius: 'none',
  outline: 0,
  _placeholder: { color: 'muted-foreground' },
  transitionProperty: 'border-color',
  transitionDuration: '150ms',
  _disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  ...autofill,
};

const restBorder = { borderColor: 'control-border', boxShadow: 'none' };
const filledRest = { bg: 'muted', borderColor: 'transparent', boxShadow: 'none' };
const focusStroke = { boxShadow: 'outline' };
const invalid = { borderColor: 'destructive-text', boxShadow: 'none', _focusVisible: { borderColor: 'destructive-text', boxShadow: 'outline' } };

/** Field with an outline all around. */
const outlined = (borderColor: string): SystemStyleObject => {
  const rest = { borderColor, boxShadow: 'none' };
  return {
    border: '1px solid',
    borderColor,
    bg: 'transparent',
    _hover: { borderColor },
    _focusVisible: { borderColor, ...focusStroke },
    _invalid: invalid,
    _readOnly: { boxShadow: 'none', _focusVisible: rest },
    _disabled: {
      opacity: 0.5,
      cursor: 'not-allowed',
      _hover: { borderColor },
      _focusVisible: rest,
    },
  };
};

export const fieldVariants = {
  outline: outlined('control-border'),
  filled: {
    border: '1px solid',
    borderColor: 'transparent',
    bg: 'muted',
    _hover: { bg: 'muted', borderColor: 'transparent' },
    _focusVisible: { ...filledRest, ...focusStroke },
    _invalid: invalid,
    _readOnly: { boxShadow: 'none', _focusVisible: filledRest },
    _disabled: {
      opacity: 0.5,
      cursor: 'not-allowed',
      _hover: { bg: 'muted', borderColor: 'transparent' },
      _focusVisible: filledRest,
    },
  },
  flushed: {
    borderBottom: '1px solid',
    borderColor: 'control-border',
    borderRadius: 'none',
    px: 0,
    bg: 'transparent',
    _hover: { borderColor: 'control-border' },
    _focusVisible: { borderColor: 'control-border', ...focusStroke },
    _invalid: invalid,
    _readOnly: { boxShadow: 'none', _focusVisible: restBorder },
    _disabled: {
      opacity: 0.5,
      cursor: 'not-allowed',
      _hover: { borderColor: 'control-border' },
      _focusVisible: restBorder,
    },
  },
} satisfies Record<string, SystemStyleObject>;

/** Search boxes sit beside outline buttons, so they share the button's lighter `border` instead of `control-border`. Focus turns that border ink, without a ring. */
const searchFocus = { borderColor: 'focus-border', boxShadow: 'none' };
export const searchVariant: SystemStyleObject = { ...outlined('border'), _focus: searchFocus, _focusVisible: searchFocus };

export const addonVariants = {
  outline: {
    border: '1px solid',
    borderColor: 'control-border',
    bg: 'muted',
    color: 'muted-foreground',
    _hover: { borderColor: 'control-border', bg: 'muted' },
  },
  filled: {
    border: '1px solid',
    borderColor: 'transparent',
    bg: 'muted',
    color: 'muted-foreground',
    _hover: { borderColor: 'transparent', bg: 'muted' },
  },
  flushed: {
    borderBottom: '1px solid',
    borderColor: 'control-border',
    borderRadius: 'none',
    px: 0,
    bg: 'transparent',
    color: 'muted-foreground',
    _hover: { borderColor: 'control-border' },
  },
} satisfies Record<string, SystemStyleObject>;

const fieldHeights = {
  xs: '32px',
  sm: '32px',
  md: '36px',
  lg: '40px',
  xl: '44px',
} as const;

const fieldPadding = {
  xs: '12px',
  sm: '12px',
  md: '12px',
  lg: '12px',
  xl: '16px',
} as const;

export type FieldSize = keyof typeof fieldHeights;

export const fieldSizeNames = ['xs', 'sm', 'md', 'lg', 'xl'] as const satisfies readonly FieldSize[];

export function fieldMetrics(size: FieldSize) {
  return {
    height: fieldHeights[size],
    fontSize: 'sm' as const,
    px: fieldPadding[size],
  };
}

export function fieldSize(size: FieldSize) {
  return fieldMetrics(size);
}

export function fieldBox(size: FieldSize) {
  const { height, fontSize } = fieldMetrics(size);
  return {
    width: height,
    height,
    fontSize,
    px: 0,
    textAlign: 'center' as const,
  };
}
