import { useEffect, useRef } from 'react';
import { useLang } from '@/hooks/use-lang';
import { PixelSprite } from './fx/pixel-sprite';

const STORAGE_KEY = 'achievement:explorer';

function hasSeenAchievement(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function markAchievementSeen(): void {
  try {
    localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // storage unavailable — show once per session only
  }
}

export function ExplorerAchievement({ onClose }: { onClose: () => void }) {
  const { t } = useLang();
  // Latest onClose without re-running the effect: the toast must not restart its
  // timer on every parent render. It is a polite status, so it never steals focus.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const close = () => onCloseRef.current();
    const timer = setTimeout(close, 8000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div className="achievement-toast" role="status" aria-live="polite">
      <div className="achievement-icon">
        ✦
        <PixelSprite
          sheet="collectBurst"
          className="achievement-burst"
          reducedMotion={window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false}
        />
      </div>
      <div className="achievement-body">
        <strong className="achievement-title">{t.achievementTitle}</strong>
        <p className="achievement-text">{t.achievementText}</p>
      </div>
      <button
        type="button"
        className="achievement-close"
        aria-label={t.closeAchievement}
        onClick={onClose}
      >
        ×
      </button>
    </div>
  );
}

export { hasSeenAchievement, markAchievementSeen };
