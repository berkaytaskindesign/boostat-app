import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { ChakraProvider, theme } from '@ds';
import { router } from './router';
import { StoreProvider } from './state/store';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ChakraProvider theme={theme}>
      <StoreProvider><RouterProvider router={router} /></StoreProvider>
    </ChakraProvider>
  </StrictMode>,
);
