import { Hero, HeroText, ButtonLink } from '../components/ui';
import usePage from '../hooks/usePage';

export default function NotFound() {
  usePage('Page not found', 'This page does not exist on the DITA website.');
  return (
    <Hero eyebrow="Error 404" title="This page" accent="isn't here.">
      <HeroText>The link may be old or mistyped.</HeroText>
      <ButtonLink to="/" className="btn-gold mt-8">Go to the home page</ButtonLink>
    </Hero>
  );
}
