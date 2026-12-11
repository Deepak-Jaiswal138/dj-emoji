import { beforeAll, describe, expect, it } from 'vitest';
import { defineDjEmojiElements } from './elements';

describe('dj-emoji web components', () => {
  beforeAll(() => {
    defineDjEmojiElements();
  });

  it('renders <dj-emoji> with consistent SVG by default and native when set="native"', () => {
    const el = document.createElement('dj-emoji');
    el.setAttribute('name', 'rocket');
    el.setAttribute('size', '32');
    document.body.appendChild(el);

    const span = el.shadowRoot?.querySelector('span.dj-wrap');
    const img = span?.querySelector('img.dj-img');
    expect(img?.getAttribute('src')).toContain('1f680.svg');
    expect(span?.getAttribute('role')).toBe('img');
    expect(span?.getAttribute('aria-label')).toBe('Rocket');

    el.setAttribute('set', 'native');
    expect(el.shadowRoot?.querySelector('span.dj-wrap')?.textContent).toBe('🚀');
  });

  it('dispatches dj-emoji-select when an item is clicked in <dj-emoji-picker>', () => {
    const picker = document.createElement('dj-emoji-picker');
    document.body.appendChild(picker);

    let selectedShortcode = '';
    picker.addEventListener('dj-emoji-select', (e: Event) => {
      selectedShortcode = (e as CustomEvent).detail.shortcode;
    });

    const firstBtn = picker.shadowRoot?.querySelector<HTMLButtonElement>('.dj-item');
    expect(firstBtn).toBeTruthy();
    firstBtn?.click();

    expect(selectedShortcode).toBeTruthy();
  });
});
