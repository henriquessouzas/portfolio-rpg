// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ThemeToggle } from './theme-toggle';

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(<ThemeToggle />));
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const radio = (label: string) => host.querySelector(`[aria-label="${label}"]`) as HTMLButtonElement;
const press = (key: string) =>
  act(() => {
    host
      .querySelector('[role="radiogroup"]')!
      .dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  });

describe('ThemeToggle', () => {
  it('renders light and dark radio buttons', () => {
    expect(host.querySelectorAll('[role="radio"]')).toHaveLength(2);
  });

  it('starts on dark by default', () => {
    expect(radio('Escuro').getAttribute('aria-checked')).toBe('true');
  });

  it('clicking Claro removes the dark class and stores light', () => {
    document.documentElement.classList.add('dark');
    act(() => radio('Claro').click());
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');
  });

  it('clicking Escuro adds the dark class and stores dark', () => {
    act(() => radio('Claro').click());
    act(() => radio('Escuro').click());
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('arrow keys wrap between the options', () => {
    press('ArrowRight');
    expect(radio('Claro').getAttribute('aria-checked')).toBe('true');
    press('ArrowLeft');
    expect(radio('Escuro').getAttribute('aria-checked')).toBe('true');
  });
});
