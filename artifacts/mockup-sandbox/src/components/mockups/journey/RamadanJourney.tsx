import { useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Check, ChevronRight, Clock3, Compass, Heart, Moon, Route, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import './RamadanJourney.css';

const chapters = [
  { title: 'Make room in your heart', caption: 'Intention, worship & learning', items: [
    { title: 'Set your intention & goals', description: 'What do you want to carry beyond Ramadan? Choose one spiritual goal that feels meaningful, not overwhelming.', prompt: 'This Ramadan, I want to…', time: '3 min' },
    { title: "Find your prayer & Qur’an rhythm", description: 'Choose a realistic time for daily reading and make room for taraweeh.', prompt: 'My daily rhythm…', time: '5 min' },
    { title: 'Choose your learning companion', description: 'Pick a book, lecture series or study circle and a short daily time to return to it.', prompt: 'I’ll learn from…', time: '4 min' },
    { title: 'Imagine life after Ramadan', description: 'Name one small habit you would like to keep after the month ends.', prompt: 'The habit I’ll carry forward…', time: '3 min' },
  ] },
  { title: 'Care for your body', caption: 'Health, nourishment & rest', items: [
    { title: 'Check in on your health', description: 'If you take medication or have a health condition, arrange a conversation with your doctor before fasting.', prompt: 'My next step…', time: '5 min' },
    { title: 'Understand fasting exemptions', description: 'Learn about your circumstances, including illness and travel, and plan any make-up fasts.', prompt: 'What I need to look into…', time: '5 min' },
    { title: 'Plan nourishing meals', description: 'Make a simple suhoor and iftar menu, then prepare an early shopping list.', prompt: 'My meal plan…', time: '8 min' },
    { title: 'Protect your rest', description: 'Plan your sleep windows and a short nap to support your energy.', prompt: 'My rest routine…', time: '4 min' },
  ] },
  { title: 'Bring ease to everyday life', caption: 'Home, family & giving', items: [
    { title: 'Plan your zakat & zakatul fitr', description: 'Calculate what is due, choose beneficiaries and decide payment dates.', prompt: 'My giving plan…', time: '8 min' },
    { title: 'Set prayer times & alarms', description: 'Get your local mosque timetable and set suhoor and iftar reminders.', prompt: 'My reminders…', time: '4 min' },
    { title: 'Make space at work', description: 'Discuss availability, shifts or annual leave with your employer.', prompt: 'My work arrangements…', time: '5 min' },
    { title: 'Gather your family', description: 'Plan shared iftars and family time with the people closest to you.', prompt: 'Our family plans…', time: '5 min' },
    { title: 'Automate your giving', description: 'Arrange regular donations and bill payments so you can focus on the month.', prompt: 'What I’ll automate…', time: '5 min' },
    { title: 'Prepare a prayer corner', description: 'Make a quiet space with your prayer mat, Qur’an and comfortable seating.', prompt: 'My prayer space…', time: '8 min' },
    { title: 'Gather your essentials', description: 'Prepare prayer clothes, personal items and Eid outfits ahead of the last ten nights.', prompt: 'My essentials…', time: '8 min' },
    { title: "Plan your i’tikaf", description: 'Decide where to stay and arrange leave if you plan to observe i’tikaf.', prompt: 'My plans…', time: '5 min' },
  ] },
];
const extra = [
  { title: 'Plan for your cycle', description: 'Anticipate fasting breaks and keep a plan for dhikr, du’a and charity.', prompt: 'My plan…', time: '4 min' },
  { title: 'Plan make-up fasts', description: 'If applicable, make a manageable plan for missed fasts from pregnancy, breastfeeding or menstruation.', prompt: 'My make-up plan…', time: '5 min' },
];

export default function RamadanJourney() {
  const [tab, setTab] = useState('journey');
  const [chapter, setChapter] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [active, setActive] = useState<(typeof extra)[number] | null>(null);
  const [draft, setDraft] = useState('');
  const [profile, setProfile] = useState(false);
  const [female, setFemale] = useState(false);
  const groups = chapters.map((c, i) => ({ ...c, items: i === 1 && female ? [...c.items, ...extra] : c.items }));
  const total = groups.reduce((n, c) => n + c.items.length, 0);
  const allItems = groups.flatMap(c => c.items);
  const completed = allItems.filter(i => done.includes(i.title)).length;
  const current = groups[chapter];
  const next = current.items.find(i => !done.includes(i.title));
  const open = (item: (typeof extra)[number]) => { setDraft(notes[item.title] || ''); setActive(item); };
  const save = () => {
    if (!active) return;
    setNotes(n => ({ ...n, [active.title]: draft }));
    setDone(d => d.includes(active.title) ? d : [...d, active.title]);
    setActive(null);
    if (current.items.every(i => i.title === active.title || done.includes(i.title)) && chapter < 2) setChapter(chapter + 1);
  };
  return <div className="rj">
    <header className="rj-head"><div className="rj-brand"><Moon size={18} strokeWidth={1.3} /> RAMADAN COMPANION</div><button className="rj-profile" aria-label="Personalize your journey" onClick={() => setProfile(true)}><SlidersHorizontal size={14} style={{ margin: 'auto' }} /></button></header>
    {tab === 'journey' && <main className="rj-fade">
      <section className="rj-intro">
        <div className="rj-kicker">A LITTLE EACH DAY</div>
        <h1 className="serif">Arrive with<br />an <em>open heart.</em></h1>
        <p className="rj-lead">Less to keep track of.<br />More room for what matters.</p>
        <svg className="rj-moon" viewBox="0 0 110 160" fill="none" aria-hidden="true">
          <path d="M15 142V55a40 40 0 0180 0v87" stroke="#d7c7ac" />
          <path d="M24 142V57a31 31 0 0162 0v85" stroke="#d7c7ac" strokeDasharray="2 4" />
          <path d="M71 47a27 27 0 11-28-24 24 24 0 0028 24z" fill="#b5694b" />
          <path d="M79 67v8m-4-4h8M43 92v10m-5-5h10M68 115v7m-3-3h6" stroke="#b5694b" strokeWidth="1.1" />
          <path d="M5 142h100M33 137h44" stroke="#d7c7ac" />
          <circle cx="56" cy="65" r="1.5" fill="#b5694b" />
        </svg>
      </section>
      <div className="rj-progress"><svg width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="none" stroke="#dddccc" strokeWidth="2" /><circle cx="16" cy="16" r="13" fill="none" stroke="#a64f38" strokeWidth="2" strokeDasharray={`${Math.max(3, completed / total * 82)} 82`} transform="rotate(-90 16 16)" /><path d="m12 16 3 3 6-6" fill="none" stroke="#a64f38" strokeWidth="1.4" /></svg><div><strong>{completed ? 'Your intention is becoming action' : 'Every journey begins with intention'}</strong><p>{completed} of {total} small steps taken</p></div><span>{Math.round(completed / total * 100)}<small style={{ fontSize: 12 }}>%</small></span></div>
      <section className="rj-feature">
        <div className="rj-kicker"><span style={{ width: 5, height: 5, borderRadius: '50%', background: '#a64f38' }} /> YOUR NEXT SMALL STEP</div><span className="rj-time"><Clock3 size={11} />{next?.time || 'Well done'}</span>
        <h2 className="serif">{next?.title || 'A chapter of care, complete.'}</h2>
        <p>{next ? chapter === 0 && next === current.items[0] ? 'Not a perfect plan. Just a sincere beginning. What will this month mean to you?' : next.description : 'Take a breath. Each step is making more room for the month ahead.'}</p>
        <button className="rj-primary" onClick={() => next ? open(next) : chapter < 2 ? setChapter(chapter + 1) : setTab('plan')}>{next ? chapter === 0 && next === current.items[0] ? 'Write my intention' : 'Take this step' : chapter < 2 ? 'Explore the next chapter' : 'Reflect on my journey'}<ArrowRight size={17} strokeWidth={1.5} /></button>
      </section>
      <section className="rj-road"><div className="rj-sectiontitle"><h2 className="serif">Your path to Ramadan</h2><button className="rj-textbutton" onClick={() => setTab('plan')}>See all steps <span aria-hidden="true">↗</span></button></div>
        {groups.map((g, i) => <button className={`rj-chapter ${chapter === i ? 'active' : ''}`} key={g.title} onClick={() => setChapter(i)} aria-pressed={chapter === i}><span className="rj-number">{g.items.every(it => done.includes(it.title)) ? <Check size={15} /> : `0${i + 1}`}</span><span><strong>{g.title}</strong><small>{g.caption}</small></span><span className="rj-count">{g.items.filter(it => done.includes(it.title)).length}/{g.items.length}</span><ChevronRight size={13} color="#939684" /></button>)}
      </section>
      <aside className="rj-quote"><Sparkles size={22} color="#a48150" strokeWidth={1} /><div><p className="serif">Small steps. A more present Ramadan.</p><small>YOUR PACE IS A GOOD PACE.</small></div></aside>
    </main>}
    {tab === 'plan' && <main className="rj-page rj-fade"><div className="rj-kicker">A PLAN THAT GROWS WITH YOU</div><h1 className="serif">Room for<br /><em>what matters.</em></h1><p className="rj-note">Your notes and next steps, together. Tap a step to reflect or use the circle to mark it complete.</p>{groups.map(g => <section key={g.title}><h2 className="serif" style={{ fontSize: 28, marginTop: 30 }}>{g.title}</h2>{g.items.map(it => <div className="rj-planrow" key={it.title}><button className={`rj-check ${done.includes(it.title) ? 'done' : ''}`} aria-label={`Mark ${it.title} ${done.includes(it.title) ? 'incomplete' : 'complete'}`} onClick={() => setDone(d => d.includes(it.title) ? d.filter(t => t !== it.title) : [...d, it.title])}>{done.includes(it.title) && <Check size={13} />}</button><button style={{ background: 'none', border: 0, textAlign: 'left', flex: 1, padding: 0, fontSize: 12 }} onClick={() => open(it)}>{it.title}{notes[it.title] && <small style={{ display: 'block', color: '#85877a', marginTop: 5 }}>{notes[it.title]}</small>}</button><ChevronRight size={13} /></div>)}</section>)}</main>}
    {tab === 'library' && <main className="rj-page rj-fade rj-library"><div className="rj-kicker">GOOD COMPANY FOR THE JOURNEY</div><h1 className="serif">Come back<br />to the <em>essentials.</em></h1><p className="rj-note">Trusted places to read, learn and give. Resources open in a new tab.</p>{[{title:'The Qur’an',sub:'Read, listen and find your daily rhythm',url:'https://quran.com'}, {title:'Prayer times',sub:'Make room for your local prayer schedule',url:'https://www.islamicfinder.org/prayer-times/'},{title:'Daily du’as',sub:'A companion for quiet moments',url:'https://sunnah.com/hisn'},{title:'Giving with purpose',sub:'Find a cause close to your heart',url:'https://www.launchgood.com'},{title:'Hadith & learning',sub:'Small lessons to carry through your day',url:'https://sunnah.com'}].map(r => <a href={r.url} target="_blank" rel="noreferrer" key={r.title}><span><strong>{r.title}</strong><small>{r.sub}</small></span><ArrowUpRight size={18} /></a>)}</main>}
    <nav className="rj-nav" aria-label="Main navigation">{[{ id: 'journey', title: 'My journey', Icon: Route }, { id: 'plan', title: 'My plan', Icon: Compass }, { id: 'library', title: 'Library', Icon: BookOpen }].map(({id, title, Icon}) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => { setTab(id); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-current={tab === id ? 'page' : undefined}><Icon size={21} strokeWidth={1.5} />{title}</button>)}</nav>
    {active && <div className="rj-overlay" onClick={() => setActive(null)}><section className="rj-dialog" role="dialog" aria-modal="true" aria-label={active.title} onClick={e => e.stopPropagation()}><button className="rj-close" onClick={() => setActive(null)} aria-label="Close reflection"><X size={20} /></button><div className="rj-kicker">A MOMENT FOR YOURSELF</div><h2 className="serif">{active.title}</h2><p>{active.description}</p><label htmlFor="rj-reflection">{active.prompt}</label><textarea id="rj-reflection" autoFocus value={draft} onChange={e => setDraft(e.target.value)} placeholder="A few words are enough." /><button className="rj-primary" onClick={save}>{done.includes(active.title) ? 'Save my reflection' : 'Save & complete this step'}<Check size={17} /></button><p className="rj-note">Your reflection stays in this preview session. There’s no right answer—only your own.</p></section></div>}
    {profile && <div className="rj-overlay" onClick={() => setProfile(false)}><section className="rj-dialog" role="dialog" aria-modal="true" aria-label="Personalize your path" onClick={e => e.stopPropagation()}><button className="rj-close" aria-label="Close personalization" onClick={() => setProfile(false)}><X size={20} /></button><Heart size={26} color="#a64f38" strokeWidth={1.3} /><h2 className="serif">Your path,<br />your circumstances.</h2><p>Choose a preparation path. You can change this at any time without losing your reflections.</p>{[{label:'General preparation',caption:'16 thoughtful steps',value:false},{label:'Include cycle & make-up planning',caption:'18 steps, with additional support',value:true}].map(o => <button className="rj-profileoption" key={o.label} onClick={() => setFemale(o.value)}><span style={{ textAlign: 'left' }}>{o.label}<small style={{ display: 'block', color: '#85877a', marginTop: 5 }}>{o.caption}</small></span>{female === o.value && <Check size={17} color="#a64f38" />}</button>)}<button className="rj-primary" style={{ marginTop: 25 }} onClick={() => setProfile(false)}>Continue my journey<ArrowRight size={17} /></button></section></div>}
  </div>;
}
