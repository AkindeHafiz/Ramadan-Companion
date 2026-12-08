import { useState } from 'react';
import { Link } from 'wouter';
import {
  ArrowDown, ArrowRight, BookOpen, CalendarDays, Check, CheckCircle2,
  ChevronDown, Clock3, Heart, Menu, ShieldCheck, Sparkles, X,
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
  ['Do I need an account?', 'No. Open the web app and begin straight away—no sign-up or email required.'],
  ['Where is my progress saved?', 'Your progress is saved locally on the device you use. It is not synced across devices or backed up to an account.'],
  ['Can I keep using it after Ramadan?', 'Yes. Daily deeds, Qur’an progress, fasting logs, reminders and summaries can support meaningful habits throughout the year.'],
  ['Who can use the tracking tools?', 'The readiness checklist has Male and Female pathways. Daily deeds, Qur’an progress, fasting logs, reminders and summaries are for anyone. The checklist is a personal guide, never a score.'],
  ['Is there an app-store listing?', 'Not yet. Ramadan Companion currently opens as a web app, with no app-store listing available.'],
];

function Brand() {
  return (
    <Link className="v2-brand" href="/v2" aria-label="Ramadan Companion home" data-testid="link-v2-brand">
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
            <a className="v2-nav-cta" href={appHref} data-testid="link-v2-nav-app">Open the app <ArrowRight size={15} /></a>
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
              <span className="v2-kicker"><span className="kicker-dot" /> A practical companion for your practice</span>
              <Link className="v2-version-link" href="/" data-testid="link-v2-version-one">Explore Version 1 <ArrowRight size={13} /></Link>
            </div>
            <div className="v2-hero-grid">
              <div className="v2-hero-copy">
                <p className="v2-overline">Ramadan, your way. The days beyond, too.</p>
                <h1>Make the good<br /><span>easier to return to.</span></h1>
                <p className="v2-intro">A flexible place to prepare, keep track of meaningful habits, and pick things back up—without pressure to do it all.</p>
                <div className="v2-hero-actions">
                  <a className="v2-button v2-button-dark" href={appHref} data-testid="link-v2-hero-open-app">Open the app <ArrowRight size={17} /></a>
                  <a className="v2-quiet-link" href="#toolkit" data-testid="link-v2-explore-toolkit">See what you can do <ArrowDown size={15} /></a>
                </div>
                <div className="v2-facts" aria-label="Getting started details">
                  <span><CheckCircle2 size={15} /> No account to create</span>
                  <span><ShieldCheck size={15} /> Saved on this device</span>
                </div>
              </div>

              <div className="v2-product-stage" aria-label="Illustrative preview of the Ramadan Companion toolkit">
                <div className="v2-stage-note note-left">Pick up where<br />you are.</div>
                <div className="v2-stage-note note-right">A little progress<br />still counts.</div>
                <div className="v2-stage-panel">
                  <div className="v2-panel-head">
                    <div className="v2-panel-brand"><img src={logoSrc} alt="" /><span>YOUR SPACE</span></div>
                    <span className="v2-today">TODAY · 01</span>
                  </div>
                  <div className="v2-panel-welcome">A good place to begin</div>
                  <div className="v2-panel-title">What matters today?</div>
                  <div className="v2-mini-progress"><span><i /></span><small>2 of 4 intentions</small></div>
                  <div className="v2-mini-checks">
                    <div><span className="mini-check checked"><Check size={12} /></span><b>Read a little Qur’an</b><small>Qur’an progress</small></div>
                    <div><span className="mini-check checked"><Check size={12} /></span><b>Make room for rest</b><small>Readiness checklist</small></div>
                    <div><span className="mini-check" /><b>Reach out to someone</b><small>Daily deeds</small></div>
                  </div>
                  <div className="v2-panel-foot"><span><Clock3 size={13} /> Your pace is the pace</span><span className="foot-bubble"><Heart size={14} /></span></div>
                </div>
                <div className="v2-float-label float-quran"><BookOpen size={15} /><span>Qur’an, at your pace</span></div>
                <div className="v2-float-label float-days"><CalendarDays size={15} /><span>Days, remembered</span></div>
                <div className="v2-stage-index"><span>01</span><i /> <span>START ANYWHERE</span></div>
              </div>
            </div>
          </div>
          <div className="v2-ticker" aria-label="Available tools">
            <div className="v2-wrap v2-ticker-inner">
              <span>ONE SPACE, YOUR CHOICE</span>
              <b>Get ready</b><i />
              <b>Track a deed</b><i />
              <b>Follow your Qur’an</b><i />
              <b>Remember a fast</b><i />
              <b>Return when it fits</b>
            </div>
          </div>
        </section>

        <section className="v2-start-section" id="how-it-works">
          <div className="v2-wrap v2-start-layout">
            <div className="v2-start-intro">
              <span className="v2-section-label">Your first few minutes</span>
              <h2>No perfect routine<br />required.</h2>
              <p>Start with what would help today. Build a rhythm if you want one. Leave room for life to happen.</p>
              <a className="v2-inline-link" href={appHref} data-testid="link-v2-start-now">Start with one thing <ArrowRight size={16} /></a>
            </div>
            <div className="v2-step-stack">
              <article className="v2-step">
                <span className="v2-step-no">01</span>
                <div><h3>Choose a starting point</h3><p>Use a readiness checklist to shape your intentions for Ramadan.</p></div>
                <span className="v2-step-icon"><CheckCircle2 size={19} /></span>
              </article>
              <article className="v2-step">
                <span className="v2-step-no">02</span>
                <div><h3>Keep the habits that matter</h3><p>Log daily deeds, Qur’an progress or fasting—one entry at a time.</p></div>
                <span className="v2-step-icon"><BookOpen size={19} /></span>
              </article>
              <article className="v2-step">
                <span className="v2-step-no">03</span>
                <div><h3>Come back without catching up</h3><p>Use reminders and personal summaries as a nudge, not a judgment.</p></div>
                <span className="v2-step-icon"><Heart size={18} /></span>
              </article>
            </div>
          </div>
        </section>

        <section className="v2-toolkit" id="toolkit">
          <div className="v2-wrap">
            <div className="v2-toolkit-head">
              <div>
                <span className="v2-section-label">A toolkit, not a test</span>
                <h2>Use what helps.<br /><em>Skip what doesn’t.</em></h2>
              </div>
              <p>Each tool has its own job. There’s no score to chase and no single right way to use your space.</p>
            </div>
            <div className="v2-tool-grid">
              <article className="v2-tool-card tool-readiness">
                <div className="tool-card-top"><span className="tool-number">01</span><span className="tool-icon"><CheckCircle2 size={20} /></span></div>
                <div className="tool-card-copy"><small>PLAN AHEAD</small><h3>Readiness checklist</h3><p>Turn good intentions into small, personal next steps.</p></div>
                <div className="tool-card-foot">Male and Female pathways <ArrowRight size={14} /></div>
                <div className="tool-lines" aria-hidden="true"><i /><i /><i /></div>
              </article>
              <article className="v2-tool-card tool-deeds">
                <div className="tool-card-top"><span className="tool-number">02</span><span className="tool-icon"><Sparkles size={20} /></span></div>
                <div className="tool-card-copy"><small>NOTICE THE LITTLE THINGS</small><h3>Daily deeds</h3><p>Keep a record of the acts you want to return to.</p></div>
                <div className="tool-pills"><span>Kindness</span><span>Gratitude</span><span>+ your own</span></div>
              </article>
              <article className="v2-tool-card tool-quran">
                <div className="tool-card-top"><span className="tool-number">03</span><span className="tool-icon"><BookOpen size={20} /></span></div>
                <div className="tool-card-copy"><small>AT YOUR OWN PACE</small><h3>Qur’an progress</h3><p>Mark your reading and see how it grows over time.</p></div>
                <div className="tool-bookmark"><span>Reading journey</span><span className="bookmark-track"><i /></span></div>
              </article>
              <article className="v2-tool-card tool-fasting">
                <div className="tool-card-top"><span className="tool-number">04</span><span className="tool-icon"><CalendarDays size={20} /></span></div>
                <div className="tool-card-copy"><small>KEEP THE DAYS IN VIEW</small><h3>Fasting log</h3><p>Remember fasts in Ramadan and through the year.</p></div>
                <div className="tool-calendar" aria-hidden="true"><span>F</span><span>S</span><span>S</span><b>·</b><b>✓</b><b>·</b></div>
              </article>
              <aside className="v2-tool-aside">
                <div className="aside-mark">+</div>
                <p className="aside-eyebrow">The point is returning</p>
                <h3>Small steps.<br />Your own rhythm.</h3>
                <p>Reminders and personal summaries can help you notice what’s working, without comparing your practice to anyone else’s.</p>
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
                <div><span className="demo-overline">TRY A SAMPLE</span><h3>Your next small step</h3></div>
                <span className="demo-count">{checked.length} / 4</span>
              </div>
              <p className="demo-caption">A readiness checklist is a guide, not a measure of your faith.</p>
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
              <span className="v2-section-label">Begin at your own pace</span>
              <h2>There’s no<br /><em>falling behind.</em></h2>
              <p>A day missed is just a day. Your companion is here when you want to pick a habit up again—without a backlog to clear or a perfect routine to maintain.</p>
              <div className="v2-return-note"><span><ArrowRight size={17} /></span><p><b>Come back to one thing.</b><br />A reading. A deed. A moment of reflection.</p></div>
              <a className="v2-button v2-button-ink" href={appHref} data-testid="link-v2-checklist-open-app">Open the app <ArrowRight size={16} /></a>
            </div>
          </div>
        </section>

        <section className="v2-privacy">
          <div className="v2-wrap v2-privacy-inner">
            <div className="privacy-lockup"><span className="privacy-icon"><ShieldCheck size={24} /></span><span>YOUR SPACE<br /><b>STAYS YOURS</b></span></div>
            <div className="privacy-copy"><span className="v2-section-label">Straightforward by design</span><h2>No account.<br /><em>No hidden sync.</em></h2></div>
            <div className="privacy-detail"><p>Begin without creating an account. Your progress is stored locally on the device you use—it won’t follow you to another device or sync to an account.</p><a href={appHref} data-testid="link-v2-privacy-open-app">Try it in your browser <ArrowRight size={15} /></a></div>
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
            <div className="final-copy-v2"><span className="v2-section-label">Make space for what matters</span><h2>Your next step<br />can be a small one.</h2><p>Open your companion. Choose one thing. Begin whenever you’re ready.</p></div>
            <a className="v2-button v2-button-dark" href={appHref} data-testid="link-v2-final-open-app">Open the app <ArrowRight size={17} /></a>
          </div>
        </section>
      </main>

      <footer className="v2-footer">
        <div className="v2-wrap v2-footer-inner">
          <Brand />
          <p>A personal companion for the habits you want to keep.</p>
          <div className="v2-footer-links">
            <Link href="/" data-testid="link-v2-footer-version-one">Version 1</Link>
            <a href="#top" data-testid="link-v2-back-top">Back to top ↑</a>
            <a href={appHref} data-testid="link-v2-footer-app">Open the app</a>
          </div>
        </div>
        <div className="v2-wrap v2-footer-bottom"><span>© {new Date().getFullYear()} Ramadan Companion</span><span>Progress stays on the device you use.</span></div>
      </footer>
    </div>
  );
}

export default LandingV2;
