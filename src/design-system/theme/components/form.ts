import { formAnatomy } from '@chakra-ui/anatomy';
import { createMultiStyleConfigHelpers } from '@chakra-ui/react';

const { definePartsStyle, defineMultiStyleConfig } = createMultiStyleConfigHelpers(formAnatomy.keys);

const form = defineMultiStyleConfig({
  baseStyle: definePartsStyle({
    requiredIndicator: {
      color: 'inherit', // from the label, so it turns red with it
      ml: '4px',
    },
    helperText: {
      fontSize: '13px',
      color: 'muted-foreground',
      mt: '8px',
    },
  }),
});

export default form;
