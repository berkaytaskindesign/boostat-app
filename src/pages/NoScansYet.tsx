import { Link } from 'react-router-dom';
import { Button } from '@ds';
import { useOpenBrand } from '../layout/BrandLayout';
import { EmptyState } from '../ui';

/** Competitors and Analysis have nothing to show until one prompt has run. */
export function NoScansYet({ page }: { page: string }) {
  const { brand } = useOpenBrand();
  return (
    <EmptyState title="Nothing here yet" action={<Button as={Link} to={`/brands/${brand.id}/prompts`} size="sm" variant="outline">Go to Prompts</Button>}>
      {page} fills in after {brand.name}'s first prompt has run.
    </EmptyState>
  );
}
