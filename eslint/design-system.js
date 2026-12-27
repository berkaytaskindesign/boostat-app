/** Shareable import rules for this theme. Import the array from an ESLint flat config. */

const iconLibraries = {
  paths: [
    {
      name: '@carbon/icons-react',
      message: 'Import icons from src/icons.',
    },
    {
      name: '@chakra-ui/icons',
      message: 'Do not use @chakra-ui/icons. Import icons from src/icons.',
    },
    {
      name: 'lucide-react',
      message: 'Import icons from src/icons.',
    },
    {
      name: '@radix-ui/react-icons',
      message: 'Import icons from src/icons.',
    },
  ],
  patterns: [
    {
      group: ['react-icons', 'react-icons/*', '@heroicons/*'],
      message: 'Import icons from src/icons.',
    },
  ],
};

const wrappedComponents = [
  'CloseButton',
  'ModalCloseButton',
  'DrawerCloseButton',
  'PopoverCloseButton',
  'Select',
  'Checkbox',
  'NumberIncrementStepper',
  'NumberDecrementStepper',
  'AccordionIcon',
  'AlertIcon',
  'FormErrorIcon',
  'Avatar',
  'TagCloseButton',
  'MenuItemOption',
  'StepIcon',
  'StatArrow',
  'AlertDialog',
  'Drawer',
  'Breadcrumb',
  'useToast',
  'CircularProgress',
  'Skeleton',
  'SkeletonText',
  'SkeletonCircle',
];

export const designSystemRestrictions = [
  {
    files: ['src/design-system/**/*.{ts,tsx}'],
    ignores: ['src/design-system/icons/**'],
    rules: {
      'no-restricted-imports': ['error', iconLibraries],
    },
  },
  {
    files: ['src/design-system/components/**/*.{ts,tsx}'],
    ignores: [
      'src/design-system/components/alertDialog.tsx',
      'src/design-system/components/accordionIcon.tsx',
      'src/design-system/components/alertIcon.tsx',
      'src/design-system/components/avatar.tsx',
      'src/design-system/components/breadcrumb.tsx',
      'src/design-system/components/checkbox.tsx',
      'src/design-system/components/closeButton.tsx',
      'src/design-system/components/decorativeIcon.tsx',
      'src/design-system/components/drawer.tsx',
      'src/design-system/components/drawerCloseButton.tsx',
      'src/design-system/components/formErrorIcon.tsx',
      'src/design-system/components/menuItemOption.tsx',
      'src/design-system/components/modalCloseButton.tsx',
      'src/design-system/components/numberDecrementStepper.tsx',
      'src/design-system/components/numberIncrementStepper.tsx',
      'src/design-system/components/popoverCloseButton.tsx',
      'src/design-system/components/circularProgress.tsx',
      'src/design-system/components/select.tsx',
      'src/design-system/components/skeleton.tsx',
      'src/design-system/components/stepIcon.tsx',
      'src/design-system/components/tagCloseButton.tsx',
      'src/design-system/components/useToast.tsx',
      'src/design-system/components/index.ts',
    ],
    rules: {
      'no-restricted-imports': ['error', {
        paths: [
          {
            name: '@chakra-ui/react',
            importNames: wrappedComponents,
            message: 'Import this from src/components.',
          },
          {
            name: '@chakra-ui/icons',
            message: 'Do not use @chakra-ui/icons. Import icons from src/icons and wrapped components from src/components.',
          },
          {
            name: '@carbon/icons-react',
            message: 'Import icons from src/icons.',
          },
          {
            name: 'lucide-react',
            message: 'Import icons from src/icons.',
          },
          {
            name: '@radix-ui/react-icons',
            message: 'Import icons from src/icons.',
          },
        ],
        patterns: iconLibraries.patterns,
      }],
    },
  },
];
