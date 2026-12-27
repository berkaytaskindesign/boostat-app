import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnswerLanding } from './AnswerLanding';
import { SiteLanding } from './SiteLanding';

/** Two versions of the landing page. The second button in each hero (`HeroActions`) leads to the other one. */
export function LandingPage() {
  const [params] = useSearchParams();
  const second = params.get('version') === '2';
  useEffect(() => { window.scrollTo(0, 0); }, [second]);
  return second ? <AnswerLanding /> : <SiteLanding />;
}
