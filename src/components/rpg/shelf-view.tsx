import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { ArrowLeft, Star, X } from 'lucide-react';
import { Button } from '@/components/rpg/ui/button';
import { fetchReadmeForRepo } from '@/lib/github';
import type { Artifact, Book } from '@/lib/portfolio-data';
import { useLang } from '@/hooks/use-lang';
import { Popup } from './popup';

const ROW_SIZE = 7;
const chunk = <T,>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, i * size + size),
  );

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInlineMarkdown(value: string): string {
  const escaped = escapeHtml(value);

  return escaped
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    // Only whole-word _emphasis_, so snake_case and URLs with underscores survive.
    .replace(/(^|[^\w/])_([^_]+)_(?!\w)/g, '$1<em>$2</em>');
}

function renderMarkdown(value: string): string {
  const source = value.replace(/\r\n/g, '\n').trim();
  if (!source) return '';

  const lines = source.split('\n');
  const blocks: string[] = [];
  let paragraph: string[] = [];
  let listItems: string[] = [];
  let quoteLines: string[] = [];
  let codeLines: string[] = [];
  let inCodeBlock = false;

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push(`<p>${formatInlineMarkdown(paragraph.join(' '))}</p>`);
      paragraph = [];
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push(`<ul>${listItems.map((item) => `<li>${formatInlineMarkdown(item)}</li>`).join('')}</ul>`);
      listItems = [];
    }
  };

  const flushQuote = () => {
    if (quoteLines.length > 0) {
      blocks.push(`<blockquote>${formatInlineMarkdown(quoteLines.join(' '))}</blockquote>`);
      quoteLines = [];
    }
  };

  const flushCode = () => {
    if (codeLines.length > 0) {
      blocks.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      codeLines = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (!line.trim()) {
      flushParagraph();
      flushList();
      flushQuote();
      continue;
    }

    if (line.startsWith('```')) {
      flushParagraph();
      flushList();
      flushQuote();
      if (inCodeBlock) {
        flushCode();
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      flushQuote();
      const level = headingMatch[1].length;
      const content = headingMatch[2].trim();
      blocks.push(`<h${level}>${formatInlineMarkdown(content)}</h${level}>`);
      continue;
    }

    if (/^>\s?/.test(line)) {
      flushParagraph();
      flushList();
      quoteLines.push(line.replace(/^>\s?/, '').trim());
      continue;
    }

    if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
      flushParagraph();
      flushQuote();
      listItems.push(line.replace(/^[-*]\s+/, '').replace(/^\d+\.\s+/, '').trim());
      continue;
    }

    paragraph.push(line.trim());
  }

  flushParagraph();
  flushList();
  flushQuote();
  if (inCodeBlock) {
    flushCode();
  }

  return blocks.join('\n');
}

function formatBookDate(value?: string, lang = 'pt'): string {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString(lang === 'en' ? 'en-GB' : 'pt-BR');
}

/** Deterministic spine shape for the i-th book, so the shelf looks hand-filled but never reshuffles. */
function spineStyle(i: number) {
  return {
    '--h': `${82 + ((i * 37) % 17)}%`,
    '--w': `${44 + ((i * 53) % 16)}px`,
  } as CSSProperties;
}

/** Small props that fill the end of a shelf row that is not full of books. */
function ShelfDecor({ seed }: { seed: number }) {
  const kind = seed % 3;
  if (kind === 0) {
    return (
      <span className="shelf-decor decor-stack" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    );
  }
  if (kind === 1) {
    return (
      <span className="shelf-decor decor-plant" aria-hidden="true">
        <i />
        <i />
      </span>
    );
  }
  return (
    <span className="shelf-decor decor-candle" aria-hidden="true">
      <i />
      <i />
    </span>
  );
}

/**
 * The chosen book: it grows out of its spine on the shelf (a FLIP from the
 * spine's box), then the cover swings open on its hinge. The inside of the
 * cover is the left page; the right page holds the description and links.
 */
function OpenBook({
  book,
  spineSelector,
  left,
  right,
}: {
  book: Book;
  spineSelector: string;
  left: ReactNode;
  right: ReactNode;
}) {
  const coverRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // Bring the whole book into view first: in a scrolling popup it used to
    // open below the fold, so only its top edge showed during the animation.
    const stage = stageRef.current;
    const scroller = stage?.closest<HTMLElement>('.popup-body');
    if (stage && scroller) {
      const offset = stage.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      scroller.scrollTop += offset - 56;
    }
    const spine = document.querySelector(spineSelector);
    const cover = coverRef.current;
    const el = bookRef.current;
    if (!spine || !cover || !el || !el.animate) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const from = spine.getBoundingClientRect();
    const to = cover.getBoundingClientRect();
    if (!to.width || !to.height) return;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width}, ${from.height / to.height})`, opacity: 0.4 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 460, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
    );
  }, [spineSelector]);
  return (
    <div ref={stageRef} className="open-book-stage">
      <div ref={bookRef} className={`open-book book-${book.color}`}>
        <div className="ob-page ob-right">{right}</div>
        <div ref={coverRef} className="ob-cover">
          <div className="ob-cover-front" aria-hidden="true">
            <span className="ob-corner tl" />
            <span className="ob-corner tr" />
            <span className="ob-corner bl" />
            <span className="ob-corner br" />
            <span className="ob-cover-emblem" />
            <strong>{book.title}</strong>
            <small>{book.subtitle}</small>
          </div>
          <div className="ob-cover-back">
            <div className="ob-page ob-left">{left}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function isGitHubUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.hostname === 'github.com' || parsed.hostname.endsWith('.github.com');
  } catch {
    return false;
  }
}

function isDocumentUrl(value: string): boolean {
  return /\.(pdf|doc|docx|ppt|pptx|png|jpg|jpeg|webp)(?:[?#].*)?$/i.test(value);
}

export function ShelfView({
  artifact,
  book,
  onBook,
  onClose,
  showClose = true,
  books: booksOverride,
  status = 'ready',
  githubUser,
  roomName,
}: {
  artifact: Artifact;
  book: Book | null;
  onBook: (book: Book | null) => void;
  onClose: () => void;
  showClose?: boolean;
  books?: Book[];
  status?: 'loading' | 'ready' | 'error';
  githubUser?: string;
  roomName?: string;
}) {
  const { t, lang } = useLang();
  const books = booksOverride ?? artifact.books ?? [];
  // README state is keyed by repo URL, so switching books never shows a stale
  // README and needs no synchronous reset inside the effect.
  const readmeUrl = book?.url && isGitHubUrl(book.url) ? book.url : null;
  const [readmeResult, setReadmeResult] = useState<{ url: string; text: string } | null>(null);
  const [readmeOpenFor, setReadmeOpenFor] = useState<string | null>(null);
  const readme = readmeResult && readmeResult.url === readmeUrl ? readmeResult.text : '';
  const readmeState: 'idle' | 'loading' | 'ready' | 'error' = !readmeUrl
    ? 'idle'
    : readmeResult?.url !== readmeUrl
      ? 'loading'
      : readme
        ? 'ready'
        : 'error';
  const readmeOpen = readmeUrl !== null && readmeOpenFor === readmeUrl;
  const setReadmeOpen = (open: boolean) => setReadmeOpenFor(open ? readmeUrl : null);
  let index = 0;

  useEffect(() => {
    if (!readmeUrl) return;
    let active = true;
    void fetchReadmeForRepo(readmeUrl).then((nextReadme) => {
      if (active) setReadmeResult({ url: readmeUrl, text: nextReadme.trim() });
    });
    return () => {
      active = false;
    };
  }, [readmeUrl]);

  const renderState = () => {
    if (status === 'loading') {
      return (
        <div className="book-detail empty" aria-live="polite">
          <span className="eyebrow">{t.projects}</span>
          <h3>{t.loadingProjects}</h3>
        </div>
      );
    }

    if (status === 'error' && books.length === 0) {
      return (
        <div className="book-detail empty" aria-live="polite">
          <span className="eyebrow">{t.projects}</span>
          <h3>{t.errorProjects}</h3>
          {githubUser ? (
            <p>
              <a href={`https://github.com/${githubUser}`} target="_blank" rel="noreferrer noopener">
                github.com/{githubUser}
              </a>
            </p>
          ) : null}
        </div>
      );
    }

    if (books.length === 0) {
      return (
        <div className="book-detail empty" aria-live="polite">
          <span className="eyebrow">{t.projects}</span>
          <h3>{t.emptyProjects}</h3>
        </div>
      );
    }

    if (book) {
      const readmeButtonLabel =
        readmeState === 'loading' ? t.loadingReadme : readmeState === 'error' ? t.readmeUnavailable : t.openReadme;

      const left = (
        <>
          <span className="ob-ex-libris" aria-hidden="true">H</span>
          <span className="eyebrow">{book.subtitle}</span>
          <h3>{book.title}</h3>
          <span className="ob-rule" aria-hidden="true" />
          {book.stars !== undefined || book.updatedAt ? (
            <div className="book-meta">
              {book.stars !== undefined ? (
                <span className="book-stat">
                  <Star size={14} /> {book.stars}
                </span>
              ) : null}
              {book.updatedAt ? (
                <span className="book-stat">{t.updatedAt(formatBookDate(book.updatedAt, lang))}</span>
              ) : null}
            </div>
          ) : null}
          <span className="ob-folio" aria-hidden="true">i</span>
        </>
      );

      return (
        <div className="book-detail-layout">
          <button type="button" className="book-back" onClick={() => onBook(null)}>
            <ArrowLeft size={16} aria-hidden="true" /> {t.backToShelf}
          </button>
          <OpenBook
            key={book.title}
            book={book}
            spineSelector=".shelf-view .book.book-open"
            left={left}
            right={
          <div className="book-detail-summary">
            <p className="ob-dropcap">{book.description}</p>
            <div className="tags">
              {book.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <div className="book-actions">
              {book.url ? (
                <a className="book-link" href={book.url} target="_blank" rel="noopener noreferrer">
                  {isDocumentUrl(book.url) ? (book.subtitle === t.certificateSubtitle ? t.openCertificate : t.openDocument) : t.viewOnGitHub}
                </a>
              ) : null}
              {!isDocumentUrl(book.url ?? '') && isGitHubUrl(book.url ?? '') ? (
                <button
                  type="button"
                  className="book-link"
                  aria-label={t.openReadme}
                  disabled={readmeState === 'loading' || readmeState === 'error'}
                  onClick={() => setReadmeOpen(true)}
                >
                  {readmeButtonLabel}
                </button>
              ) : null}
            </div>
            <span className="ob-folio" aria-hidden="true">ii</span>
          </div>
            }
          />
          {readmeOpen && readme ? (
            <Popup title={`${book.title} — README`} onClose={() => setReadmeOpen(false)} width={640} storageKey={`readme:${book.title}`}>
              <div className="book-readme-popup">
                <div className="book-readme-shell">
                  <div className="royal-seal" aria-hidden="true">
                    <span>H</span>
                  </div>
                  <div
                    className="book-readme-content book-readme-markdown"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(readme) }}
                  />
                </div>
              </div>
            </Popup>
          ) : null}
        </div>
      );
    }

    return (
      <>
        <span className="eyebrow">{t.chooseBook}</span>
        <h3>{t.projectsOnShelf(books.length)}</h3>
        <p>{t.clickSpine}</p>
      </>
    );
  };

  return (
    <section className={`shelf-view room-B${book ? ' is-reading' : ''}`} aria-label={`${t.shelfPrefix} ${artifact.name}`}>
      <div className="shelf-head">
        <div>
          <span className="eyebrow">{roomName ? `${roomName} / ${artifact.name}` : artifact.name}</span>
          <h2>{artifact.title}</h2>
          <p>{artifact.description}</p>
        </div>
        {showClose ? (
          <Button variant="ghost" size="icon" aria-label={t.closeShelf} onClick={onClose}>
            <X />
          </Button>
        ) : null}
      </div>
      <div className="shelf-body">
        {status === 'loading' || status === 'error' || books.length === 0 ? (
          <div className="bookcase bookcase-empty">{status === 'loading' ? '…' : null}</div>
        ) : (
          <div className="bookcase">
            <span className="bookcase-crown" aria-hidden="true" />
            {chunk(books, ROW_SIZE).map((row, r) => (
              <div className="shelf-row" key={r}>
                <span className="bookend" aria-hidden="true" />
                {row.map((b) => {
                  const i = index++;
                  const open = book?.title === b.title;
                  // One word fits a spine at pixel size; the full title is in the label and tooltip.
                  const shortTitle = b.title.split(/[\s_-]+/)[0];
                  return (
                    <button
                      type="button"
                      key={b.title}
                      className={`book book-${b.color} band-${i % 3} ${open ? 'book-open' : ''}`}
                      style={spineStyle(i)}
                      aria-pressed={open}
                      aria-label={`${b.title}, ${b.subtitle}`}
                      title={b.title}
                      onClick={() => onBook(open ? null : b)}
                    >
                      <span className="book-band top" aria-hidden="true" />
                      <span className="book-emblem" aria-hidden="true" />
                      <span className="book-title">{shortTitle}</span>
                      <span className="book-band bottom" aria-hidden="true" />
                    </button>
                  );
                })}
                {row.length < ROW_SIZE ? <ShelfDecor seed={r + row.length} /> : null}
              </div>
            ))}
          </div>
        )}
        <article className={`book-detail${book ? ' has-book' : ''}`} aria-live="polite">
          {renderState()}
        </article>
      </div>
    </section>
  );
}
