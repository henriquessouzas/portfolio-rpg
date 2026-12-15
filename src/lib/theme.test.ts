// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readStoredTheme, storeTheme, resolveTheme, applyTheme } from './theme';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
});

describe('readStoredTheme', () => {
  it('defaults to dark when nothing is stored', () => {
    expect(readStoredTheme()).toBe('dark');
  });

  it('defaults to dark for an invalid stored value', () => {
    localStorage.setItem('theme', 'invalid');
    expect(readStoredTheme()).toBe('dark');
  });

  it('returns the stored light or dark value', () => {
    localStorage.setItem('theme', 'light');
    expect(readStoredTheme()).toBe('light');
    localStorage.setItem('theme', 'dark');
    expect(readStoredTheme()).toBe('dark');
  });

  it('defaults to dark when localStorage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('unavailable');
    });
    expect(readStoredTheme()).toBe('dark');
    spy.mockRestore();
  });
});

describe('storeTheme', () => {
  it('persists light and dark', () => {
    storeTheme('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    storeTheme('light');
    expect(localStorage.getItem('theme')).toBe('light');
  });

  it('does not throw when localStorage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('unavailable');
    });
    expect(() => storeTheme('dark')).not.toThrow();
    spy.mockRestore();
  });
});

describe('resolveTheme', () => {
  it('resolves light and dark directly', () => {
    expect(resolveTheme('light')).toBe('light');
    expect(resolveTheme('dark')).toBe('dark');
  });
});

describe('applyTheme', () => {
  it('toggles the dark class on the root element', () => {
    applyTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    applyTheme('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('updates meta theme-color when the meta tag exists', () => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);

    applyTheme('dark');
    expect(meta.content).toBe('#1a1426');

    applyTheme('light');
    expect(meta.content).toBe('#faf1dc');

    meta.remove();
  });
});
