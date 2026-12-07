import { useState } from 'react';
import {
  ArrowDown, ArrowRight, BookOpen, CalendarDays, Check, CheckCircle2,
  Flame, Heart, Menu, MoonStar, Bell, ShieldCheck,
  Sparkles, Sun, X,
} from 'lucide-react';

type ChecklistMode = 'brother' | 'sister';
const brandMarkSrc = `${import.meta.env.BASE_URL}assets/brand-mark.svg`;

const checklistItems: Record<ChecklistMode, string[]> = {
  brother: ['Refresh my intention', 'Plan a daily Qur’an moment', 'Set a realistic sleep rhythm', 'Choose one act of service'],
  sister: ['Refresh my intention', 'Plan a daily Qur’an moment', 'Make room for rest and worship', 'Choose one act of service'],
};

const faqItems = [
  {
    q: 'Do I need to create an account?',
    a: 'No. You can open Ramadan Companion and begin straight away—no sign-up or email required.',
  },
  {
    q: 'Where is my progress stored?',
    a: 'For now, your progress is stored locally on the device you use. It is not synced across devices or backed up to an account.',
  },
  {
    q: 'Can I use it outside Ramadan?',
    a: 'Yes. Daily deeds, Qur’an progress, fasting logs, reminders and summaries are there to support meaningful habits throughout the year.',
  },
  {
    q: 'How does the readiness checklist work?',
    a: 'Choose the checklist that fits you and mark preparation steps as you go. It is a personal guide, not a score or a measure of anyone’s faith.',
  },
  {
    q: 'Is there an iPhone or Android app-store listing?',
    a: 'Not yet. Ramadan Companion currently opens as a web app. There are no app-store links available at this time.',
  },
];

function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <a href="/" className={footer ? 'footer-brand' : 'brand'} aria-label="Ramadan Companion home" data-testid="link-brand-home">
      <img src={brandMarkSrc} width="38" height="38" alt="" />
      <span>Ramadan Companion</span>
    </a>
  );
}

function CrescentIllustration() {
  return (
    <div className="moon-art" aria-hidden="true">
      <svg viewBox="0 0 330 360" fill="none">
        <path d="M165 27C91 27 31 87 31 161c0 74 60 134 134 134 38 0 72-16 97-42-13 6-27 9-42 9-62 0-112-50-112-112 0-53 36-97 85-109-9-9-18-14-28-14Z" fill="#F5A9C6" />
        <path d="M166 38c-68 0-123 55-123 123s55 123 123 123c23 0 45-6 63-17-8 2-17 3-26 3-64 0-116-52-116-116 0-51 33-94 79-109Z" stroke="#C0705A" strokeWidth="1.5" opacity=".45" />
        <path d="m244 75 8 18 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2 8-18Z" fill="#7B6AE0" />
        <circle cx="79" cy="76" r="4" fill="#8CC68B" />
        <circle cx="271" cy="172" r="5" fill="#C0705A" />
        <circle cx="68" cy="217" r="3" fill="#7B6AE0" />
        <path d="M79 117v13m-6.5-6.5h13M274 235v12m-6-6h12" stroke="#8CC68B" strokeWidth="2" strokeLinecap="round" />
        <path d="M130 319c16 7 36 11 56 9" stroke="#C0705A" strokeWidth="2" strokeLinecap="round" opacity=".65" />
      </svg>
    </div>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mode, setMode] = useState<ChecklistMode>('brother');
  const [checked, setChecked] = useState<number[]>([0, 1]);
  const menuItems = [
    ['A thoughtful start', '#start'],
    ['What you can track', '#features'],
    ['A year of small deeds', '#year-round'],
    ['Questions', '#questions'],
  ];

  const toggleChecklistItem = (index: number) => {
    setChecked((current) => current.includes(index)
      ? current.filter((item) => item !== index)
      : [...current, index]);
  };

  const chooseMode = (nextMode: ChecklistMode) => {
    setMode(nextMode);
    setChecked([0, 1]);
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="container nav-inner">
          <Brand />
          <nav className={`nav-links${menuOpen ? ' open' : ''}`} aria-label="Main navigation">
            {menuItems.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)} data-testid={`link-nav-${href.slice(1)}`}>{label}</a>
            ))}
            <a className="nav-cta" href="/" data-testid="link-nav-start">Open the app <ArrowRight size={14} /></a>
          </nav>
          <button
            className="mobile-menu-button"
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            data-testid="button-mobile-menu"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="start">
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="eyebrow">Make room for what matters</span>
              <h1>A gentler way to <em>get ready</em> for Ramadan.</h1>
              <p className="hero-lede">Prepare with intention. Keep the good going, one day at a time. A personal space for your worship habits—during Ramadan and all year long.</p>
              <div className="hero-actions">
                <a className="button-primary" href="/" data-testid="link-hero-start">Start today <ArrowRight size={16} /></a>
                <a className="text-link" href="#features" data-testid="link-explore-features">Take a look <ArrowDown size={15} /></a>
              </div>
              <div className="hero-note"><CheckCircle2 size={14} /> No account needed. Your progress stays on this device.</div>
            </div>

            <div className="hero-art" aria-label="A preview of the Ramadan Companion app">
              <div className="hero-side-caption">A little more present, each day</div>
              <div className="orb" />
              <CrescentIllustration />
              <div className="float-tag tag-quran"><BookOpen size={15} /> Qur’an, at your pace</div>
              <div className="float-tag tag-fast"><CalendarDays size={15} /> Fasting, remembered</div>
              <div className="float-tag tag-reminder"><Bell size={14} /> Gentle reminders</div>
              <div className="app-preview">
                <div className="preview-top">
                  <div className="preview-mark"><img src={brandMarkSrc} alt="" /> TODAY</div>
                  <span className="preview-day">Ramadan Companion</span>
                </div>
                <div className="preview-greeting">A fresh page</div>
                <div className="preview-title">Today, with intention</div>
                <div className="preview-streak">
                  <div><b>A little progress</b><span>Small steps still count</span></div>
                  <div className="streak-icon"><Flame size={15} /></div>
                </div>
                <div className="preview-list-title">A few good things</div>
                <div className="preview-row"><span className="preview-check checked"><Check size={9} /></span> Read a little Qur’an</div>
                <div className="preview-row"><span className="preview-check checked"><Check size={9} /></span> Make space for gratitude</div>
                <div className="preview-row"><span className="preview-check" /> Reach out to someone</div>
                <div className="preview-progress"><i /></div>
              </div>
            </div>
          </div>
        </section>

        <div className="trust-strip" aria-label="At a glance">
          <div className="container trust-inner">
            <span className="trust-item"><MoonStar size={15} /> Personal preparation</span>
            <span className="trust-divider" />
            <span className="trust-item"><Heart size={15} /> Habits beyond Ramadan</span>
            <span className="trust-divider" />
            <span className="trust-item"><ShieldCheck size={15} /> Progress stored on-device</span>
            <span className="trust-divider" />
            <span className="trust-item"><Sparkles size={15} /> Begin without an account</span>
          </div>
        </div>

        <section className="section" id="features">
          <div className="container feature-layout">
            <div className="feature-intro">
              <div className="section-heading">
                <span className="eyebrow">A companion for your practice</span>
                <h2>Less pressure.<br />More presence.</h2>
                <p>Bring a few meaningful intentions into one calm place. Use what helps, leave what doesn’t, and move at your own pace.</p>
              </div>
              <div className="feature-list" aria-label="Explore the preparation checklist">
                <div className="feature-link active">
                  <span className="feature-number">01</span>
                  <span><strong>Prepare in your own way</strong>Personalized readiness lists for brothers and sisters.</span>
                </div>
                <div className="feature-link">
                  <span className="feature-number">02</span>
                  <span><strong>Keep track of good deeds</strong>Notice the small acts you want to return to.</span>
                </div>
                <div className="feature-link">
                  <span className="feature-number">03</span>
                  <span><strong>See your progress gently</strong>Simple summaries to help you reflect, not compare.</span>
                </div>
              </div>
            </div>

            <div className="feature-showcase">
              <div className="showcase-label">A personal starting point</div>
              <h3 className="showcase-heading">Get ready in a way that feels like yours.</h3>
              <div className="checklist-card">
                <div className="checklist-head">
                  <b>My Ramadan readiness</b>
                  <span>4 small intentions</span>
                </div>
                <div className="segmented" role="group" aria-label="Choose your readiness checklist">
                  <button type="button" className={mode === 'brother' ? 'selected' : ''} onClick={() => chooseMode('brother')} aria-pressed={mode === 'brother'} data-testid="button-checklist-brother">For brothers</button>
                  <button type="button" className={mode === 'sister' ? 'selected' : ''} onClick={() => chooseMode('sister')} aria-pressed={mode === 'sister'} data-testid="button-checklist-sister">For sisters</button>
                </div>
                <div>
                  {checklistItems[mode].map((item, index) => (
                    <label className="checklist-item" key={`${mode}-${item}`}>
                      <input
                        type="checkbox"
                        checked={checked.includes(index)}
                        onChange={() => toggleChecklistItem(index)}
                        data-testid={`checkbox-readiness-${index}`}
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
                <div className="checklist-foot">
                  <span>Preparation, one step at a time</span>
                  <b>{checked.length} of 4 noted</b>
                </div>
              </div>
              <div className="showcase-stamp"><span>Start where</span><b>you are</b></div>
            </div>
          </div>
        </section>

        <section className="section habit-section" id="year-round">
          <div className="container habit-inner">
            <div className="habit-copy">
              <span className="eyebrow">Beyond the month</span>
              <h2>Let the good you begin keep finding its way back.</h2>
              <p>Ramadan can be a beginning, not a finish line. Keep a gentle record of daily deeds, Qur’an reading, fasting and reminders as your routine changes through the year.</p>
              <div className="habit-metrics">
                <div className="metric"><strong>Daily</strong><span>deeds and reflections</span></div>
                <div className="metric"><strong>Your pace</strong><span>Qur’an progress</span></div>
                <div className="metric"><strong>Anytime</strong><span>fasting log</span></div>
              </div>
              <a className="text-link" href="/" style={{ color: '#e3dafa' }} data-testid="link-year-round-start">Make a little space today <ArrowRight size={15} /></a>
            </div>
            <div className="habit-card" aria-label="Illustration of a weekly personal progress summary">
              <div className="habit-card-top"><b>This week, at a glance</b><span>A personal reflection</span></div>
              <div className="week-grid">
                {[
                  ['M', 'done'], ['T', 'done'], ['W', 'partial'], ['T', 'done'], ['F', 'done'], ['S', 'partial'], ['S', 'done'],
                ].map(([day, state], index) => (
                  <div className="week-day" key={`${day}-${index}`}>
                    <small>{day}</small>
                    <div className={`week-dot ${state}`}>{state === 'done' ? <Check size={14} /> : state === 'partial' ? <Sun size={13} /> : null}</div>
                  </div>
                ))}
              </div>
              <div className="habit-summary"><span>Little moments, remembered</span><b>Keep going gently</b></div>
              <div className="chart" aria-hidden="true">
                {[30, 47, 37, 59, 45, 68, 52, 78, 57, 66, 48, 88, 63, 75].map((height, i) => <i key={i} style={{ height: `${height}%` }} />)}
              </div>
            </div>
          </div>
        </section>

        <section className="section ritual-section">
          <div className="container">
            <div className="ritual-head">
              <div className="section-heading">
                <span className="eyebrow">Tools for the everyday</span>
                <h2>Made for real life,<br />not perfect routines.</h2>
              </div>
              <p>Pick up where you left off. A quiet log or a useful nudge can make it easier to return to what matters.</p>
            </div>
            <div className="ritual-grid">
              <article className="ritual-card quran">
                <div className="ritual-icon"><BookOpen size={19} /></div>
                <small>Read & reflect</small>
                <h3>Qur’an progress</h3>
                <p>Keep a record of your reading and notice the journey over time, one sitting at a time.</p>
              </article>
              <article className="ritual-card fasting">
                <div className="ritual-icon"><CalendarDays size={19} /></div>
                <small>Mark the days</small>
                <h3>Fasting log</h3>
                <p>Remember the fasts you keep, in Ramadan and beyond it.</p>
              </article>
              <article className="ritual-card reminders">
                <div className="ritual-icon"><Bell size={18} /></div>
                <small>A gentle nudge</small>
                <h3>Reminders</h3>
                <p>Set reminders around the habits you want to make room for.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="personal-section">
          <div className="container personal-inner">
            <div className="personal-art" aria-hidden="true">
              <svg viewBox="0 0 300 290" fill="none">
                <path d="M150 29 174 69 222 54 207 102 249 127 207 151 222 199 174 184 150 226 126 184 78 199 93 151 51 127 93 102 78 54 126 69 150 29Z" stroke="#C0705A" strokeWidth="1.5" opacity=".7"/>
                <path d="M150 62 169 94 207 83 195 121 227 140 195 159 207 197 169 186 150 218 131 186 93 197 105 159 73 140 105 121 93 83 131 94 150 62Z" fill="#E9B19C" fillOpacity=".48" stroke="#C0705A" strokeWidth="1.2"/>
                <circle cx="150" cy="140" r="29" fill="#F5F3EF" stroke="#7B6AE0" strokeWidth="1.5"/>
                <path d="M151 119a22 22 0 1 0 17 34 19 19 0 0 1-17-34Z" fill="#7B6AE0"/>
                <path d="m178 108 4 9 10 1-7 6 2 10-9-5-9 5 2-10-7-6 10-1 4-9Z" fill="#C0705A"/>
              </svg>
            </div>
            <div className="personal-copy">
              <span className="eyebrow">Personal by design</span>
              <h2>Your practice is yours.<br />So is your progress.</h2>
              <p>There’s no account to set up before you begin. Right now, your progress is saved on the device you use, so your notes and habits stay close at hand.</p>
              <div className="privacy-note"><ShieldCheck size={17} /><span><strong>Clear and simple:</strong> progress currently stays on this device. It won’t follow you to another device, and there’s no account sync yet.</span></div>
            </div>
          </div>
        </section>

        <section className="steps-section">
          <div className="container">
            <div className="steps-head">
              <span className="eyebrow">A simple beginning</span>
              <h2>Start with one small thing.</h2>
              <p>No setup ceremony. Open the app, choose what matters to you, and begin whenever you’re ready.</p>
            </div>
            <div className="steps-row">
              <article className="step"><div className="step-index">01</div><h3>Open your companion</h3><p>Start today from your browser. You can begin without creating an account.</p></article>
              <article className="step"><div className="step-index">02</div><h3>Choose your intentions</h3><p>Make a short plan with the readiness checklist and the habits you care about.</p></article>
              <article className="step"><div className="step-index">03</div><h3>Return, gently</h3><p>Log a deed, a reading or a fast. Let your own progress be enough.</p></article>
            </div>
          </div>
        </section>

        <section className="faq-section" id="questions">
          <div className="container faq-layout">
            <div className="faq-intro">
              <span className="eyebrow">Good to know</span>
              <h2>A few things you might be wondering.</h2>
              <p>We believe a companion should be clear about what it can—and can’t—do.</p>
            </div>
            <div className="faq-list">
              {faqItems.map((item, index) => (
                <details key={item.q} open={index === 0}>
                  <summary data-testid={`faq-question-${index}`}>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="container final-inner">
            <div className="final-copy">
              <h2>Begin with the intention<br />you have today.</h2>
              <p>One small step is a real place to start.</p>
            </div>
            <div className="final-action">
              <a className="button-primary" href="/" data-testid="link-final-start">Open Ramadan Companion <ArrowRight size={16} /></a>
              <small>No account needed to begin</small>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <Brand footer />
          <div className="footer-copy">A companion for the days that matter. © {new Date().getFullYear()} Ramadan Companion</div>
          <nav className="footer-links" aria-label="Footer navigation">
            <a href="#features" data-testid="link-footer-features">Features</a>
            <a href="#questions" data-testid="link-footer-questions">Questions</a>
            <a href="/" data-testid="link-footer-open-app">Open app</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export default App;
