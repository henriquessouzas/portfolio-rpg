import { Check, Copy, Mail, Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { githubUrl, linkedinUrl, mailtoUrl } from '@/lib/contact';
import type { Profile } from '@/lib/portfolio-data';
import { useLang } from '@/hooks/use-lang';

function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.33-3.37-1.33-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.54 2.36 1.1 2.93.84.09-.66.35-1.1.64-1.35-2.22-.25-4.55-1.11-4.55-4.96 0-1.1.39-2 1.03-2.7-.1-.25-.45-1.29.1-2.69 0 0 .84-.27 2.75 1.02A9.51 9.51 0 0 1 12 6.78c.85 0 1.71.12 2.51.35 1.9-1.29 2.74-1.02 2.74-1.02.55 1.4.2 2.44.1 2.69.64.7 1.03 1.6 1.03 2.7 0 3.86-2.34 4.71-4.57 4.96.36.32.68.94.68 1.9v2.81c0 .26.18.58.69.48A10 10 0 0 0 12 2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function LinkedInMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M6.94 8.5A1.56 1.56 0 1 1 6.9 5.38a1.56 1.56 0 0 1 .04 3.12ZM5.5 10.12h2.9v8.38H5.5zm5.1 0h2.77v1.14h.04c.39-.74 1.33-1.52 2.74-1.52 2.93 0 3.47 1.93 3.47 4.44v4.32h-2.9v-4.04c0-1-.02-2.28-1.39-2.28-1.39 0-1.6 1.08-1.6 2.2v4.12h-2.9z"
        fill="currentColor"
      />
    </svg>
  );
}

const MAX_MESSAGE = 2000;
type SendState = 'idle' | 'sending' | 'sent' | 'error';

export function Messenger({ profile }: { profile: Profile }) {
  const { t } = useLang();
  const firstName = profile.name.trim().split(/\s+/)[0] || t.friend;
  const email = profile.email.trim();
  const github = profile.github.trim();
  const linkedin = profile.linkedin.trim();
  const [state, setState] = useState<SendState>('idle');
  const [length, setLength] = useState(0);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const emailLink = email ? mailtoUrl({ email, subject: t.emailSubject, body: t.emailGreeting(firstName) }) : '';

  // Sends in the background so the visitor never leaves the site; the plain
  // form action stays as the fallback when scripts are off.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (data._honey) return; // filled only by bots
    setState('sending');
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, _replyto: data.email }),
      });
      const result = (await response.json().catch(() => ({}))) as { success?: string | boolean };
      if (!response.ok || String(result.success) === 'false') throw new Error('send failed');
      form.reset();
      setLength(0);
      setState('sent');
    } catch {
      setState('error');
    }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="messenger-popup">
      <p className="messenger-intro">{t.messengerIntro}</p>

      {email ? (
        state === 'sent' ? (
          <div className="messenger-sent" role="status">
            <span className="messenger-sent-icon" aria-hidden="true">
              <Check size={22} />
            </span>
            <strong>{t.messageSent}</strong>
            <span>{t.messageSentDetail}</span>
            <button type="button" className="messenger-again" onClick={() => setState('idle')}>
              {t.sendAnother}
            </button>
          </div>
        ) : (
          <form
            className="messenger-form"
            action={`https://formsubmit.co/${email}`}
            method="POST"
            onSubmit={(event) => void handleSubmit(event)}
          >
            <input type="hidden" name="_subject" value={t.emailSubject} />
            <input type="hidden" name="_template" value="table" />
            <input type="text" name="_honey" className="messenger-honey" tabIndex={-1} autoComplete="off" aria-hidden="true" />

            <div className="messenger-row">
              <label>
                <span>{t.yourName}</span>
                <input type="text" name="name" placeholder={t.yourName} autoComplete="name" maxLength={80} required />
              </label>
              <label>
                <span>{t.yourEmail}</span>
                <input type="email" name="email" placeholder={t.emailPlaceholder} autoComplete="email" maxLength={120} required />
              </label>
            </div>
            <label>
              <span className="messenger-label-row">
                {t.message}
                <span className="messenger-count" aria-live="off">
                  {length}/{MAX_MESSAGE}
                </span>
              </span>
              <textarea
                name="message"
                rows={4}
                placeholder={t.writeMessage}
                minLength={10}
                maxLength={MAX_MESSAGE}
                required
                onChange={(event) => setLength(event.target.value.length)}
              />
            </label>
            {state === 'error' && (
              <p className="messenger-error" role="alert">
                {t.messageError}{' '}
                <a href={emailLink}>{t.openEmailApp}</a>
              </p>
            )}
            <button type="submit" className="messenger-submit" disabled={state === 'sending'}>
              <Send size={16} aria-hidden="true" />
              {state === 'sending' ? t.sending : t.sendMessage}
            </button>
          </form>
        )
      ) : null}

      <div className="messenger-actions">
        {email || github || linkedin ? <span className="messenger-or">{t.orReachDirectly}</span> : null}
        {email ? (
          <div className="messenger-email-row">
            <a className="messenger-link" href={emailLink} aria-label={t.sendEmailTo(email)}>
              <span className="messenger-icon" aria-hidden="true">
                <Mail size={18} />
              </span>
              <span className="messenger-address">{email}</span>
            </a>
            <button
              type="button"
              className="messenger-copy"
              onClick={() => void copyEmail()}
              aria-label={copied ? t.copied : t.copyEmail}
              title={copied ? t.copied : t.copyEmail}
            >
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              <span>{copied ? t.copied : t.copyEmail}</span>
            </button>
          </div>
        ) : null}

        {github ? (
          <a
            className="messenger-link"
            href={githubUrl(profile)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.openGitHub}
          >
            <span className="messenger-icon" aria-hidden="true">
              <GitHubMark />
            </span>
            <span>GitHub</span>
          </a>
        ) : null}

        {linkedin ? (
          <a
            className="messenger-link"
            href={linkedinUrl(profile)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.openLinkedIn}
          >
            <span className="messenger-icon" aria-hidden="true">
              <LinkedInMark />
            </span>
            <span>LinkedIn</span>
          </a>
        ) : null}
      </div>
    </div>
  );
}
