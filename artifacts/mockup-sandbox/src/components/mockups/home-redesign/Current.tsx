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
} from "lucide-react";

import "./_group.css";
import "./Current.css";

const destinations = [
  {
    title: "Ramadan Readiness",
    caption: "Preparation checklist, reflections and tips",
    meta: "Choose checklist",
    icon: Moon,
    tone: "warm",
  },
  {
    title: "Self-improvement",
    caption: "Daily worship habits, Qur’an reading and fasting log",
    meta: "0/22 today",
    icon: Sun,
    tone: "primary",
  },
  {
    title: "Dashboard",
    caption: "Compare your days and view your Ramadan summary",
    icon: TrendingUp,
    tone: "success",
  },
  {
    title: "Invite a friend",
    caption: "Share Ramadan Companion and earn the Spreading Goodness badge",
    icon: Gift,
    tone: "warm",
  },
  {
    title: "Profile",
    caption: "Your account details, milestones and checklist preference",
    icon: UserRound,
    tone: "primary",
  },
  {
    title: "Reminders & backup",
    caption: "Practice notifications and saved data",
    icon: Bell,
    tone: "success",
  },
];

function BrandControls() {
  return (
    <div className="home-brand-row">
      <div className="home-brand">
        <img src="/__mockup/images/companion-logo.png" alt="" />
        <span>
          <strong>RAMADAN</strong>
          <strong>COMPANION</strong>
        </span>
      </div>
      <div className="home-controls">
        <div className="palette-control" aria-label="Colour scheme">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="theme-control" aria-label="Light and dark mode">
          <span className="theme-active"><Sun size={16} /></span>
          <span><Moon size={16} /></span>
        </div>
        <button className="menu-control" aria-label="Open menu">
          <Menu size={20} />
        </button>
      </div>
    </div>
  );
}

function Header() {
  return (
    <header className="home-header">
      <svg className="header-rosette" viewBox="0 0 230 230" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <polygon points="115,2 143,87 228,115 143,143 115,228 87,143 2,115 87,87" />
          <polygon points="115,28 135,95 202,115 135,135 115,202 95,135 28,115 95,95" />
          <circle cx="115" cy="115" r="78" />
          <circle cx="115" cy="115" r="30" />
        </g>
      </svg>
      <BrandControls />
      <h1>Home</h1>
      <p>Your starting point for daily worship, Ramadan preparation and progress.</p>
    </header>
  );
}

function SeasonCard() {
  return (
    <section className="current-season">
      <div className="current-season-top">
        <span className="current-season-icon"><Moon size={15} /></span>
        <span className="current-kicker">PREPARATION</span>
      </div>
      <h2>60 days until Ramadan</h2>
      <p>Prepare your heart, home and schedule while building daily habits.</p>
      <div className="current-progress-label">
        <span>Today’s practice</span>
        <span>0%</span>
      </div>
      <div className="current-progress-track"><span /></div>
    </section>
  );
}

function StreakCard() {
  return (
    <section className="current-streak">
      <div className="streak-heading">
        <span className="streak-icon"><Zap size={18} /></span>
        <div className="streak-title">
          <span>USAGE STREAK</span>
          <strong>Start your streak</strong>
        </div>
        <span className="streak-badge"><span className="lock-mark">●</span> No badge yet</span>
      </div>
      <strong className="streak-level">Your first badge unlocks at one active day.</strong>
      <p>Mark a deed, checklist item or reading to start your streak.</p>
      <div className="streak-next">
        <span>Next badge: First Step</span>
        <span>0/1 days</span>
      </div>
      <div className="streak-track"><span /></div>
    </section>
  );
}

function Snapshot({
  icon: Icon,
  value,
  label,
  tone,
}: {
  icon: typeof CheckCircle2;
  value: string;
  label: string;
  tone: string;
}) {
  return (
    <div className="snapshot-card">
      <Icon className={`snapshot-icon ${tone}`} size={16} />
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function ExploreList() {
  return (
    <section className="current-explore">
      <div className="current-section-title">
        <h2>Explore</h2>
        <p>Jump straight to any part of your companion.</p>
      </div>
      <div className="destination-list">
        {destinations.map(({ title, caption, meta, icon: Icon, tone }) => (
          <div className="destination-row" key={title}>
            <span className={`destination-icon ${tone}`}><Icon size={18} /></span>
            <span className="destination-copy">
              <span className="destination-title-line">
                <strong>{title}</strong>
                {meta ? <small className={tone}>{meta}</small> : null}
              </span>
              <span className="destination-caption">{caption}</span>
            </span>
            <ChevronRight size={18} className="destination-chevron" />
          </div>
        ))}
      </div>
    </section>
  );
}

function TabBar() {
  return (
    <nav className="home-tabbar" aria-label="Main navigation">
      <div className="tab-active"><Home size={19} /><span>Home</span></div>
      <div><Moon size={19} /><span>Ramadan</span></div>
      <div><TrendingUp size={19} /><span>Self-improvement</span></div>
    </nav>
  );
}

export function Current() {
  return (
    <div className="home-device current-home">
      <div className="home-scroll">
        <Header />
        <main className="current-content">
          <SeasonCard />
          <StreakCard />
          <div className="snapshot-row">
            <Snapshot icon={CheckCircle2} value="0" label="Deeds today" tone="primary" />
            <Snapshot icon={BookOpen} value="0/30" label="Qur’an juz’" tone="warm" />
            <Snapshot icon={Moon} value="0" label="Fasts logged" tone="success" />
          </div>
          <ExploreList />
        </main>
      </div>
      <TabBar />
    </div>
  );
}
