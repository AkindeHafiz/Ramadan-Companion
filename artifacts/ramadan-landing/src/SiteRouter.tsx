import { useEffect } from 'react';
import { Route, Router, Switch, useLocation } from 'wouter';
import App from './App';
import LandingV2 from './LandingV2';
import NotFound from './pages/not-found';

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

function SiteRoutes() {
  const [location] = useLocation();
  const isVersionTwo = location === '/v2';

  useEffect(() => {
    document.title = isVersionTwo
      ? 'Ramadan Companion — A practical companion for your practice'
      : 'Ramadan Companion — Prepare with intention';

    const description = isVersionTwo
      ? 'Prepare for Ramadan and keep meaningful habits going all year. Start without an account, with progress stored on your device.'
      : 'Prepare for Ramadan and keep meaningful worship habits going all year. Track daily deeds, Qur’an progress and fasting—no account needed to begin.';
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    window.scrollTo(0, 0);
  }, [isVersionTwo]);

  return (
    <Switch>
      <Route path="/" component={App} />
      <Route path="/v2" component={LandingV2} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function SiteRouter() {
  return (
    <Router base={basePath}>
      <SiteRoutes />
    </Router>
  );
}
