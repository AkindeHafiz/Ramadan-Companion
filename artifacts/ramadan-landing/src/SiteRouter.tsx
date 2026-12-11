import { useEffect } from 'react';
import { Route, Router, Switch, useLocation } from 'wouter';
import App from './App';
import LandingV2 from './LandingV2';
import InviteLanding from './pages/invite';
import NotFound from './pages/not-found';

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

function SiteRoutes() {
  const [location] = useLocation();
  const isVersionOne = location === '/v1';
  const isInvite = location === '/invite';

  useEffect(() => {
    document.title = isInvite
      ? 'You’re invited — Ramadan Companion'
      : isVersionOne
        ? 'Ramadan Companion — Prepare with intention'
        : 'Ramadan Companion — A gentler way to get ready for Ramadan';

    const description = isInvite
      ? 'A friend invited you to build good habits and prepare for Ramadan with Ramadan Companion.'
      : isVersionOne
        ? 'Prepare for Ramadan with a personal readiness checklist and track daily deeds, Qur’an progress, fasting and habits throughout the year.'
        : 'Prepare for Ramadan with a personal readiness checklist, Qur’an progress, daily deeds and fasting logs. Keep meaningful habits going beyond the month.';
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    window.scrollTo(0, 0);
  }, [isInvite, isVersionOne]);

  return (
    <Switch>
      <Route path="/invite" component={InviteLanding} />
      <Route path="/" component={LandingV2} />
      <Route path="/v1" component={App} />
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
