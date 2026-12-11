import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Moon } from 'lucide-react';
import { useSearch } from 'wouter';
import './invite.css';

const landingHomeUrl = import.meta.env.BASE_URL;

export default function InviteLanding() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const search = useSearch();
  const referralCode = new URLSearchParams(search).get('ref')?.trim() ?? '';
  const validCode = /^[A-Za-z0-9_-]{8,32}$/.test(referralCode);
  const appInviteUrl = validCode
    ? `mobile://invite-accept?ref=${encodeURIComponent(referralCode)}`
    : null;

  const copyCode = async () => {
    if (!validCode) return;
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopyState('copied');
    } catch {
      setCopyState('manual');
    }
  };

  return (
    <main className="invite-page">
      <header className="invite-header">
        <a className="invite-brand" href={landingHomeUrl} aria-label="Ramadan Companion home">
          <img src={`${landingHomeUrl}assets/companion-logo.png`} alt="" />
          <span>RAMADAN<br />COMPANION</span>
        </a>
        <a className="invite-site-link" href={landingHomeUrl}>About the app</a>
      </header>

      <section className="invite-main" aria-labelledby="invite-title">
        <article className="invite-card">
          <div className="invite-moon" aria-hidden="true"><Moon size={24} strokeWidth={1.6} /></div>
          <p className="invite-eyebrow">SPREAD GOODNESS</p>
          <h1 id="invite-title">
            {validCode ? 'A friend invited you.' : 'This invitation needs a fresh link.'}
          </h1>
          <p className="invite-lead">
            {validCode
              ? 'Build good habits and prepare for Ramadan with someone you know.'
              : 'Ask your friend to resend the invitation with its referral code.'}
          </p>

          {validCode ? (
            <>
              <div className="invite-code-panel">
                <div>
                  <span className="invite-code-label">YOUR INVITATION CODE</span>
                  <code>{referralCode}</code>
                </div>
                <button className="invite-copy" type="button" onClick={() => void copyCode()}>
                  {copyState === 'copied' ? <Check size={17} /> : <Copy size={17} />}
                  {copyState === 'copied' ? 'Copied' : 'Copy'}
                </button>
              </div>

              {appInviteUrl ? (
                <a className="invite-open-button" href={appInviteUrl}>
                  Open in Ramadan Companion <ArrowUpRight size={18} />
                </a>
              ) : null}

              <p className="invite-note" aria-live="polite">
                {copyState === 'manual'
                  ? 'Clipboard access was unavailable. You can select the code above and copy it.'
                  : 'Account sign-up is not open yet. Keep this code and use it when registration becomes available.'}
              </p>
            </>
          ) : (
            <a className="invite-open-button" href={landingHomeUrl}>
              Visit Ramadan Companion <ArrowUpRight size={18} />
            </a>
          )}
        </article>
      </section>
      <footer className="invite-footer">
        Your invitation code stays in this link. You can return to it later.
      </footer>
    </main>
  );
}
