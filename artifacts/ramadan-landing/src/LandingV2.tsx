import { useState } from 'react';
import { Link } from 'wouter';
import {
  ArrowDown, ArrowRight, BookOpen, CalendarDays, Check, CheckCircle2,
  ChevronDown, Clock3, Heart, Menu, Sparkles, X,
} from 'lucide-react';
import './landing-v2.css';

type Pathway = 'male' | 'female';

const logoSrc = `${import.meta.env.BASE_URL}assets/companion-logo.png`;
const appHref = '/';

const readiness: Record<Pathway, string[]> = {
  male: ['Set one intention for the month', 'Choose a Qur’an moment', 'Make a little room for rest', 'Plan one act of kindness'],
  female: ['Set one intention for the month', 'Choose a Qur’an moment', 'Make room for rest and worship', 'Plan one act of kindness'],
};

const questions = [
  ['What can I do with Ramadan Companion?', 'Build a readiness plan for Ramadan, then use the checklist, daily deeds, Qur’an progress, fasting logs, reminders and summaries to support the habits you want to keep.'],
  ['Can I keep using it after Ramadan?', 'Yes. Keep using daily deeds, Qur’an progress, fasting logs, reminders and summaries to support meaningful habits throughout the year.'],
  ['Who can use the tracking tools?', 'The readiness checklist has Male and Female pathways. Daily deeds, Qur’an progress, fasting logs, reminders and summaries are for anyone. The checklist is a personal guide, never a score.'],
  ['Is there an app-store listing?', 'Not yet. Ramadan Companion currently opens as a web app, with no app-store listing available.'],
  ['How do reminders and summaries help?', 'They can help you notice what is working and choose what you want to continue, without comparing your practice to anyone else’s.'],
];

function Brand() {
  return (
    <Link className="v2-brand" href="/" aria-label="Ramadan Companion home" data-testid="link-v2-brand">
      <img src={logoSrc} alt="" />
      <span>Ramadan <b>Companion</b></span>
    </Link>
  );
}

function LandingV2() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pathway, setPathway] = useState<Pathway>('female');
  const [checked, setChecked] = useState<number[]>([0, 1]);

  const changePathway = (next: Pathway) => {
    setPathway(next);
    setChecked([0, 1]);
  };

  const toggleCheck = (index: number) => {
    setChecked((current) => current.includes(index)
      ? current.filter((item) => item !== index)
      : [...current, index]);
  };

  return (
    <div className="landing-v2">
      <header className="v2-header">
        <div className="v2-wrap v2-nav">
          <Brand />
          <nav className={`v2-nav-links${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
            <a href="#toolkit" onClick={() => setMenuOpen(false)} data-testid="link-v2-nav-toolkit">Your toolkit</a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)} data-testid="link-v2-nav-start">How to start</a>
            <a href="#questions" onClick={() => setMenuOpen(false)} data-testid="link-v2-nav-questions">Good to know</a>
          <a className="v2-nav-cta" href={appHref} data-testid="link-v2-nav-app">Start your Ramadan plan <ArrowRight size={15} /></a>
          </nav>
          <button
            className="v2-menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            data-testid="button-v2-mobile-menu"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      <main>
        <section className="v2-hero" id="top">
          <div className="v2-wrap">
            <div className="v2-hero-topline">
              <span className="v2-kicker"><span className="kicker-dot" /> A gentler start to Ramadan</span>
            </div>
            <div className="v2-hero-grid">
              <div className="v2-hero-copy">
                <p className="v2-overline">Get started on the right foot</p>
                <h1>A gentler way to<br /><span>get ready for<br />Ramadan.</span></h1>
                <p className="v2-intro">Prepare with intention using a readiness checklist, Qur’an progress, fasting logs and daily deeds. Build a plan for the month, then keep the habits that help beyond Ramadan.</p>
                <div className="v2-hero-actions">
                  <a className="v2-button v2-button-dark" href={appHref} data-testid="link-v2-hero-open-app">Start your Ramadan plan <ArrowRight size={17} /></a>
                  <a className="v2-quiet-link" href="#toolkit" data-testid="link-v2-explore-toolkit">Explore your toolkit <ArrowDown size={15} /></a>
                </div>
                <div className="v2-facts" aria-label="Getting started details">
                  <span><CheckCircle2 size={15} /> Start with what matters</span>
                  <span><Heart size={15} /> For Ramadan and beyond</span>
                </div>
              </div>

              <div className="v2-product-stage" aria-label="Illustrative preview of the Ramadan Companion toolkit">
                <div className="v2-stage-panel">
                  <div className="v2-panel-head">
                    <div className="v2-panel-brand"><img src={logoSrc} alt="" /><span>RAMADAN PLAN</span></div>
                    <span className="v2-today">READY · 01</span>
                  </div>
                  <div className="v2-panel-welcome">A good place to begin</div>
                  <div className="v2-panel-title">Ready for Ramadan?</div>
                  <div className="v2-mini-progress"><span><i /></span><small>2 of 4 steps</small></div>
                  <div className="v2-mini-checks">
                    <div><span className="mini-check checked"><Check size={12} /></span><b>Set an intention</b><small>Ramadan readiness</small></div>
                    <div><span className="mini-check checked"><Check size={12} /></span><b>Choose Qur’an time</b><small>Reading plan</small></div>
                    <div><span className="mini-check" /><b>Plan a kind act</b><small>Daily deeds</small></div>
                  </div>
                  <div className="v2-panel-foot"><span><Clock3 size={13} /> One step at a time</span><span className="foot-bubble"><Heart size={14} /></span></div>
                </div>
              </div>
            </div>
          </div>
          <div className="v2-ticker" aria-label="Available tools">
            <div className="v2-wrap v2-ticker-inner">
              <span>RAMADAN PREPARATION, YOUR WAY</span>
              <b>Plan with intention</b><i />
              <b>Read Qur’an</b><i />
              <b>Track a fast</b><i />
              <b>Do a good deed</b><i />
              <b>Keep what helped</b>
            </div>
          </div>
        </section>

        <section className="v2-start-section" id="how-it-works">
          <div className="v2-wrap v2-start-layout">
            <div className="v2-start-intro">
              <span className="v2-section-label">A thoughtful start to Ramadan</span>
              <h2>Enter Ramadan<br />with a plan.</h2>
              <p>Choose one or two intentions, shape a routine that fits your life, and leave space for the unexpected.</p>
              <a className="v2-inline-link" href={appHref} data-testid="link-v2-start-now">Build your Ramadan plan <ArrowRight size={16} /></a>
            </div>
            <div className="v2-step-stack">
              <article className="v2-step">
                <span className="v2-step-no">01</span>
                <div><h3>Start with your readiness checklist</h3><p>Set intentions and plan a realistic Ramadan routine.</p></div>
                <span className="v2-step-icon"><CheckCircle2 size={19} /></span>
              </article>
              <article className="v2-step">
                <span className="v2-step-no">02</span>
                <div><h3>Choose what you want to track</h3><p>Keep Qur’an progress, daily deeds and fasting in view.</p></div>
                <span className="v2-step-icon"><BookOpen size={19} /></span>
              </article>
              <article className="v2-step">
                <span className="v2-step-no">03</span>
                <div><h3>Carry what helps beyond Ramadan</h3><p>Use reminders and summaries to keep meaningful habits going.</p></div>
                <span className="v2-step-icon"><Heart size={18} /></span>
              </article>
            </div>
          </div>
        </section>

        <section className="v2-toolkit" id="toolkit">
          <div className="v2-wrap">
            <div className="v2-toolkit-head">
              <div>
                <span className="v2-section-label">Your Ramadan toolkit</span>
                <h2>Prepare with intention.<br /><em>Keep what helps.</em></h2>
              </div>
              <p>Get ready for the month ahead with tools for planning and tracking. Keep using the ones that support your practice afterwards.</p>
            </div>
            <div className="v2-tool-grid">
              <article className="v2-tool-card tool-readiness">
                <div className="tool-card-top"><span className="tool-number">01</span><span className="tool-icon"><CheckCircle2 size={20} /></span></div>
                <div className="tool-card-copy"><small>GET READY</small><h3>Readiness checklist</h3><p>Turn your intentions for Ramadan into realistic next steps.</p></div>
                <div className="tool-card-foot">Male and Female pathways <ArrowRight size={14} /></div>
                <div className="tool-lines" aria-hidden="true"><i /><i /><i /></div>
              </article>
              <article className="v2-tool-card tool-deeds">
                <div className="tool-card-top"><span className="tool-number">02</span><span className="tool-icon"><Sparkles size={20} /></span></div>
                <div className="tool-card-copy"><small>MAKE ROOM FOR GOOD</small><h3>Daily deeds</h3><p>Notice the small acts of kindness and gratitude you want to keep.</p></div>
                <div className="tool-pills"><span>Kindness</span><span>Gratitude</span><span>+ your own</span></div>
              </article>
              <article className="v2-tool-card tool-quran">
                <div className="tool-card-top"><span className="tool-number">03</span><span className="tool-icon"><BookOpen size={20} /></span></div>
                <div className="tool-card-copy"><small>MAKE TIME FOR QUR’AN</small><h3>Qur’an progress</h3><p>Choose a reading goal and follow your progress at your own pace.</p></div>
                <div className="tool-bookmark"><span>Reading journey</span><span className="bookmark-track"><i /></span></div>
              </article>
              <article className="v2-tool-card tool-fasting">
                <div className="tool-card-top"><span className="tool-number">04</span><span className="tool-icon"><CalendarDays size={20} /></span></div>
                <div className="tool-card-copy"><small>KEEP THE DAYS IN VIEW</small><h3>Fasting log</h3><p>Remember fasts in Ramadan and through the year.</p></div>
                <div className="tool-calendar" aria-hidden="true"><span>F</span><span>S</span><span>S</span><b>·</b><b>✓</b><b>·</b></div>
              </article>
              <aside className="v2-tool-aside">
                <div className="aside-mark">+</div>
                <p className="aside-eyebrow">Prepare with intention</p>
                <h3>A steady start.<br />A lasting rhythm.</h3>
                <p>Start Ramadan with a plan that fits your life. Reminders and personal summaries can help the habits that matter last beyond the month.</p>
                <span className="aside-tools"><Clock3 size={15} /> Reminders <i /> <Heart size={15} /> Summaries</span>
              </aside>
            </div>
            <div className="v2-anyone-note"><span className="anyone-rule" /><p><b>For everyone:</b> daily deeds, Qur’an progress, fasting logs, reminders and summaries are available to anyone. The readiness checklist has Male and Female pathways.</p></div>
          </div>
        </section>

        <section className="v2-interactive">
          <div className="v2-wrap v2-interactive-layout">
            <div className="v2-checklist-demo">
              <div className="demo-header">
                <div><span className="demo-overline">TRY A SAMPLE</span><h3>Your Ramadan starting point</h3></div>
                <span className="demo-count">{checked.length} / 4</span>
              </div>
              <p className="demo-caption">Shape your intentions and practical plans. This checklist is a guide, not a measure of your faith.</p>
              <div className="demo-tabs" role="group" aria-label="Choose a sample readiness checklist">
                <button type="button" className={pathway === 'male' ? 'active' : ''} onClick={() => changePathway('male')} aria-pressed={pathway === 'male'} data-testid="button-v2-pathway-male">Male</button>
                <button type="button" className={pathway === 'female' ? 'active' : ''} onClick={() => changePathway('female')} aria-pressed={pathway === 'female'} data-testid="button-v2-pathway-female">Female</button>
              </div>
              <div className="demo-checklist">
                {readiness[pathway].map((item, index) => (
                  <label className="demo-check-row" key={`${pathway}-${item}`}>
                    <input type="checkbox" checked={checked.includes(index)} onChange={() => toggleCheck(index)} data-testid={`checkbox-v2-intention-${index}`} />
                    <span className="custom-check" aria-hidden="true">{checked.includes(index) && <Check size={13} />}</span>
                    <span>{item}</span>
                  </label>
                ))}
              </div>
              <div className="demo-bottom"><span><CheckCircle2 size={14} /> Just a starting point</span><span>{checked.length} noted</span></div>
            </div>
            <div className="v2-interactive-copy">
              <span className="v2-section-label">After Ramadan, keep what helped</span>
              <h2>Start ready.<br /><em>Keep growing.</em></h2>
              <p>Use the checklist to enter Ramadan with intention. After the month, keep tracking the habits that still matter to you—at your own pace, without pressure to do it all.</p>
              <div className="v2-return-note"><span><ArrowRight size={17} /></span><p><b>One intention at a time.</b><br />A Qur’an moment. A good deed. Time to rest.</p></div>
              <a className="v2-button v2-button-ink" href={appHref} data-testid="link-v2-checklist-open-app">Start your Ramadan plan <ArrowRight size={16} /></a>
            </div>
          </div>
        </section>

        <section className="v2-privacy">
          <div className="v2-wrap v2-privacy-inner">
            <div className="privacy-lockup"><span className="privacy-icon"><Heart size={24} /></span><span>BEYOND<br /><b>RAMADAN</b></span></div>
            <div className="privacy-copy"><span className="v2-section-label">Keep the good going</span><h2>Carry your habits<br /><em>into the year.</em></h2></div>
            <div className="privacy-detail"><p>Daily deeds, Qur’an progress, fasting logs, reminders and summaries can help you stay connected to the habits you want to continue after Ramadan.</p><a href={appHref} data-testid="link-v2-privacy-open-app">Keep building your practice <ArrowRight size={15} /></a></div>
          </div>
        </section>

        <section className="v2-faq" id="questions">
          <div className="v2-wrap v2-faq-layout">
            <div className="faq-intro-v2">
              <span className="v2-section-label">Clear answers, no fine print</span>
              <h2>Good to<br />know.</h2>
              <p>Here’s what to expect before you begin.</p>
            </div>
            <div className="v2-faq-list">
              {questions.map(([question, answer], index) => (
                <details key={question} open={index === 0}>
                  <summary data-testid={`summary-v2-question-${index}`}><span>{question}</span><ChevronDown size={18} /></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="v2-final">
          <div className="v2-wrap v2-final-inner">
            <div className="final-sticker"><img src={logoSrc} alt="" /><span>START<br />WHERE<br />YOU ARE</span></div>
            <div className="final-copy-v2"><span className="v2-section-label">Start with a clear intention</span><h2>Get ready for Ramadan.<br />Keep what helps beyond it.</h2><p>Begin with your readiness checklist, then choose the practices you want to carry through the year.</p></div>
            <a className="v2-button v2-button-dark" href={appHref} data-testid="link-v2-final-open-app">Start your Ramadan plan <ArrowRight size={17} /></a>
          </div>
        </section>
      </main>

      <footer className="v2-footer">
        <div className="v2-wrap v2-footer-inner">
          <Brand />
          <p>A gentler start to Ramadan, with support for the habits you keep beyond it.</p>
          <div className="v2-footer-links">
            <a href="#top" data-testid="link-v2-back-top">Back to top ↑</a>
            <a href={appHref} data-testid="link-v2-footer-app">Open the app</a>
          </div>
        </div>
        <div className="v2-wrap v2-footer-bottom"><span>© {new Date().getFullYear()} Ramadan Companion</span><span>Prepare for Ramadan. Keep the good going.</span></div>
      </footer>
    </div>
  );
}

export default LandingV2;
