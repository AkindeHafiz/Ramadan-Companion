import {
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Gift,
  Home,
  Menu,
  Moon,
  Sun,
  TrendingUp,
  UserRound,
  Zap,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

import "./_group.css";
import "./DailyFocusHome.css";

const destinations = [
  { title: "Ramadan Readiness", caption: "Preparation checklist, reflections and tips", meta: "Choose checklist", icon: Moon, tone: "warm" },
  { title: "Dashboard", caption: "Compare your days and view your Ramadan summary", icon: TrendingUp, tone: "success" },
  { title: "Invite a friend", caption: "Share Ramadan Companion and earn the Spreading Goodness badge", icon: Gift, tone: "warm" },
  { title: "Profile", caption: "Your account details, milestones and checklist preference", icon: UserRound, tone: "primary" },
  { title: "Reminders & backup", caption: "Practice notifications and saved data", icon: Bell, tone: "success" },
];

function BrandControls() {
  return (
    <div className="df-brand-row">
      <div className="df-brand">
        <img src="/__mockup/images/companion-logo.png" alt="" />
        <span><strong>RAMADAN</strong><strong>COMPANION</strong></span>
      </div>
      <div className="df-controls">
        <button className="df-palette" aria-label="Colour scheme"><span /><span /><span /><span /></button>
        <button className="df-theme" aria-label="Light and dark mode"><span className="active"><Sun size={15} /></span><span><Moon size={15} /></span></button>
        <button className="df-menu" aria-label="Open menu"><Menu size={19} /></button>
      </div>
    </div>
  );
}

function DestinationRow({ item }: { item: (typeof destinations)[number] }) {
  const Icon = item.icon;
  return (
    <button className="df-destination" type="button">
      <span className={`df-destination-icon ${item.tone}`}><Icon size={17} /></span>
      <span className="df-destination-copy">
        <span className="df-title-line"><strong>{item.title}</strong>{item.meta ? <small>{item.meta}</small> : null}</span>
        <span className="df-caption">{item.caption}</span>
      </span>
      <ChevronRight size={17} className="df-chevron" />
    </button>
  );
}

export function DailyFocusHome() {
  return (
    <div className="daily-focus-home">
      <div className="df-scroll">
        <header className="df-header">
          <BrandControls />
          <div className="df-greeting">
            <h1>Home</h1>
            <p>A gentle place to begin today.</p>
          </div>
        </header>

        <main className="df-content">
          <section className="df-ritual">
            <div className="df-ritual-top">
              <span className="df-moon-mark"><Moon size={17} /></span>
              <span>60 days until Ramadan</span>
              <Sparkles size={16} className="df-sparkle" />
            </div>
            <div className="df-ritual-copy">
              <span className="df-overline">TODAY’S PRACTICE</span>
              <h2>Make room for<br />one good deed.</h2>
              <p>Your worship habits, Qur’an reading and fasting log—all in one calm place.</p>
            </div>
            <div className="df-progress">
              <div className="df-progress-label"><span>Today’s progress</span><strong>0 of 22</strong></div>
              <div className="df-progress-track"><span /></div>
            </div>
            <button className="df-primary-action" type="button">
              <span>Go to Self-improvement</span><ArrowUpRight size={17} />
            </button>
            <div className="df-card-orbit" aria-hidden="true"><i /><i /><i /></div>
          </section>

          <section className="df-streak">
            <span className="df-streak-icon"><Zap size={17} /></span>
            <div className="df-streak-copy">
              <span className="df-streak-label">YOUR USAGE STREAK</span>
              <strong>Start with today</strong>
              <p>Mark a deed or reading to begin.</p>
            </div>
            <span className="df-streak-count">0 days</span>
          </section>

          <section className="df-snapshot" aria-label="Your progress">
            <div className="df-snapshot-heading"><span>Your progress, at a glance</span><span className="df-rule" /></div>
            <div className="df-metrics">
              <div className="df-metric"><CheckCircle2 size={15} /><strong>0</strong><span>Deeds today</span></div>
              <div className="df-metric"><BookOpen size={15} /><strong>0/30</strong><span>Qur’an juz’</span></div>
              <div className="df-metric"><Moon size={15} /><strong>0</strong><span>Fasts logged</span></div>
            </div>
          </section>

          <section className="df-explore">
            <div className="df-section-head"><div><span className="df-eyebrow">YOUR COMPANION</span><h2>When you need it</h2></div></div>
            <button className="df-destination df-feature-destination" type="button">
              <span className="df-destination-icon primary"><Sun size={17} /></span>
              <span className="df-destination-copy"><span className="df-title-line"><strong>Self-improvement</strong><small>0/22 today</small></span><span className="df-caption">Daily worship habits, Qur’an reading and fasting log</span></span>
              <ChevronRight size={17} className="df-chevron" />
            </button>
            <div className="df-destinations">{destinations.map((item) => <DestinationRow key={item.title} item={item} />)}</div>
          </section>
        </main>
        <footer className="df-footer-note">Steady steps. A softer heart.</footer>
      </div>
      <nav className="df-tabbar" aria-label="Main navigation">
        <div className="df-tab active"><Home size={19} /><span>Home</span></div>
        <div className="df-tab"><Moon size={19} /><span>Ramadan</span></div>
        <div className="df-tab"><TrendingUp size={19} /><span>Self-improvement</span></div>
      </nav>
    </div>
  );
}
