import { useEffect, useRef, useState } from 'react';
import { Download, LoaderCircle } from 'lucide-react';
import { useLang } from '@/hooks/use-lang';
import { Popup } from './popup';

export type ResumeLang = 'pt' | 'en';

/**
 * Shows the résumé inside the site before anyone downloads it. The résumés
 * are Word files, so they are drawn as pages with docx-preview, which is
 * only loaded the first time the viewer opens.
 */
export function ResumeViewer({
  files,
  initial,
  onClose,
}: {
  files: Record<ResumeLang, string>;
  initial: ResumeLang;
  onClose: () => void;
}) {
  const { t } = useLang();
  const [lang, setLang] = useState<ResumeLang>(initial);
  // Keyed by file, so switching language shows "loading" without a reset inside the effect.
  const [result, setResult] = useState<{ url: string; status: 'ready' | 'error' } | null>(null);
  const pages = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const url = files[lang];
  const status = result?.url === url ? result.status : 'loading';
  const fileName = decodeURIComponent(url.split('/').pop()?.split('?')[0] ?? 'resume.docx');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [{ renderAsync }, response] = await Promise.all([import('docx-preview'), fetch(url)]);
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.blob();
        if (cancelled || !pages.current) return;
        pages.current.replaceChildren();
        await renderAsync(data, pages.current, undefined, {
          className: 'resume-docx',
          inWrapper: true,
          ignoreLastRenderedPageBreak: true,
          breakPages: true,
          experimental: true,
        });
        if (!cancelled) setResult({ url, status: 'ready' });
      } catch {
        if (!cancelled) setResult({ url, status: 'error' });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [url]);

  // Word pages are ~816px wide; shrink them to the window instead of scrolling sideways.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => setZoom(Math.min(1, (el.clientWidth - 24) / 816));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Popup title={t.resume} onClose={onClose} width={900} storageKey="resume">
      <div className="resume-viewer">
        <div className="resume-toolbar">
          <div className="resume-tabs" role="tablist" aria-label={t.resumeLanguage}>
            {(['pt', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                role="tab"
                aria-selected={lang === code}
                className="resume-tab"
                onClick={() => setLang(code)}
              >
                {code === 'pt' ? 'Português' : 'English'}
              </button>
            ))}
          </div>
          <a className="resume-download" href={url} download={fileName}>
            <Download size={16} aria-hidden="true" />
            {t.downloadResume}
          </a>
        </div>
        <div ref={stage} className="resume-stage" aria-busy={status === 'loading'}>
          {status === 'loading' && (
            <p className="resume-status">
              <LoaderCircle size={18} className="resume-spin" aria-hidden="true" /> {t.loadingResume}
            </p>
          )}
          {status === 'error' && (
            <p className="resume-status">
              {t.resumeError}{' '}
              <a href={url} download={fileName}>
                {t.downloadResume}
              </a>
            </p>
          )}
          <div
            ref={pages}
            className="resume-pages"
            data-ready={status === 'ready' || undefined}
            style={{ zoom }}
          />
        </div>
      </div>
    </Popup>
  );
}
