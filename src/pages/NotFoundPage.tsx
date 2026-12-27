import { Link } from 'react-router-dom';
import { Box, Button } from '@ds';
import { EmptyState } from '../ui';

export function NotFoundPage() {
  return (
    <Box as="main" p={6}>
      <EmptyState title="Page not found" action={<Button as={Link} to="/" size="sm">Go to All brands</Button>}>This brand or page doesn't exist, or it was only in the sample data of an earlier visit.</EmptyState>
    </Box>
  );
}
