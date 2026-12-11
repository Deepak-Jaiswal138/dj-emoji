import { EMOJI_CATEGORIES, SKIN_TONE_LABELS } from '../core/data';
import type { EmojiCategory, EmojiRecord, EmojiSet, SkinTone } from '../core/types';
import {
  applySkinTone,
  getDjEmojiConfig,
  getEmoji,
  getEmojiImageUrl,
  resolveEmoji,
  searchEmojis,
} from '../core/utils';

export interface DjEmojiSelectDetail {
  emoji: EmojiRecord;
  unicode: string;
  shortcode: string;
}

const BaseHTMLElement: typeof HTMLElement =
  typeof HTMLElement !== 'undefined'
    ? HTMLElement
    : (class {} as unknown as typeof HTMLElement);

function formatSize(size: string | null): string {
  if (!size) return '1.25em';
  return /^\d+(\.\d+)?$/.test(size.trim()) ? `${size.trim()}px` : size.trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderEmojiMarkup(
  unicode: string,
  label: string,
  emojiSet: EmojiSet,
  decorative: boolean,
  lazy = false,
): string {
  const url = getEmojiImageUrl(unicode, emojiSet);
  if (!url) {
    return escapeHtml(unicode);
  }
  const alt = decorative ? '' : escapeHtml(label);
  const loadingAttr = lazy ? 'loading="lazy"' : '';
  return `<img class="dj-img" src="${escapeHtml(url)}" alt="${alt}" ${loadingAttr} draggable="false" data-fallback="${escapeHtml(unicode)}" />`;
}

function attachImageFallbacks(container: ParentNode): void {
  container.querySelectorAll<HTMLImageElement>('img.dj-img').forEach((img) => {
    img.addEventListener(
      'error',
      () => {
        const fallback = img.dataset.fallback ?? img.alt ?? '';
        const span = document.createElement('span');
        span.textContent = fallback;
        img.replaceWith(span);
      },
      { once: true },
    );
  });
}

/**
 * Framework-agnostic `<dj-emoji>` Custom Element.
 */
export class DjEmojiElement extends BaseHTMLElement {
  static get observedAttributes(): string[] {
    return ['name', 'size', 'skin-tone', 'label', 'decorative', 'set'];
  }

  private root: ShadowRoot | null = null;

  connectedCallback(): void {
    if (!this.root && typeof this.attachShadow === 'function') {
      this.root = this.attachShadow({ mode: 'open' });
    }
    this.render();
  }

  attributeChangedCallback(): void {
    this.render();
  }

  get name(): string {
    return this.getAttribute('name') ?? '';
  }

  set name(value: string) {
    this.setAttribute('name', value);
  }

  get size(): string {
    return this.getAttribute('size') ?? '';
  }

  set size(value: string) {
    this.setAttribute('size', value);
  }

  get skinTone(): SkinTone {
    return (this.getAttribute('skin-tone') as SkinTone) || 'default';
  }

  set skinTone(value: SkinTone) {
    this.setAttribute('skin-tone', value);
  }

  get emojiSet(): EmojiSet {
    return (this.getAttribute('set') as EmojiSet) || getDjEmojiConfig().set;
  }

  set emojiSet(value: EmojiSet) {
    this.setAttribute('set', value);
  }

  private render(): void {
    if (!this.root) return;

    const { unicode, label } = resolveEmoji(this.name, this.skinTone);
    const fontSize = formatSize(this.getAttribute('size'));
    const customLabel = this.getAttribute('label');
    const decorative = this.hasAttribute('decorative');
    const ariaLabel = customLabel ?? label;
    const inner = renderEmojiMarkup(unicode, ariaLabel, this.emojiSet, decorative);

    this.root.innerHTML = `
      <style>
        :host {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          vertical-align: middle;
          line-height: 1;
        }
        span.dj-wrap {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: ${escapeHtml(fontSize)};
          line-height: 1;
          user-select: none;
          font-family: "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif;
        }
        img.dj-img {
          width: 1em;
          height: 1em;
          display: inline-block;
          vertical-align: middle;
          object-fit: contain;
          user-select: none;
        }
      </style>
      <span
        class="dj-wrap"
        ${decorative ? 'aria-hidden="true"' : `role="img" aria-label="${escapeHtml(ariaLabel)}"`}
        title="${decorative ? '' : escapeHtml(ariaLabel)}"
      >${inner}</span>
    `;

    attachImageFallbacks(this.root);
  }
}

/**
 * Framework-agnostic `<dj-emoji-picker>` Custom Element.
 * Dispatches `dj-emoji-select` CustomEvent with `{ emoji, unicode, shortcode }`.
 */
export class DjEmojiPickerElement extends BaseHTMLElement {
  static get observedAttributes(): string[] {
    return ['skin-tone', 'category', 'search-placeholder', 'theme', 'columns', 'set'];
  }

  private root: ShadowRoot | null = null;
  private query = '';
  private activeCategory: EmojiCategory | 'all' = 'all';
  private activeSkinTone: SkinTone = 'default';
  private hoveredEmoji: EmojiRecord | null = null;

  private get emojiSet(): EmojiSet {
    return (this.getAttribute('set') as EmojiSet) || getDjEmojiConfig().set;
  }

  connectedCallback(): void {
    if (!this.root && typeof this.attachShadow === 'function') {
      this.root = this.attachShadow({ mode: 'open' });
    }
    const initialCat = this.getAttribute('category') as EmojiCategory | 'all' | null;
    if (initialCat) this.activeCategory = initialCat;
    const initialTone = this.getAttribute('skin-tone') as SkinTone | null;
    if (initialTone) this.activeSkinTone = initialTone;
    this.render();
  }

  attributeChangedCallback(name: string, _oldVal: string | null, newVal: string | null): void {
    if (name === 'category' && newVal) {
      this.activeCategory = newVal as EmojiCategory | 'all';
    }
    if (name === 'skin-tone' && newVal) {
      this.activeSkinTone = newVal as SkinTone;
    }
    this.render();
  }

  private updateGrid(): void {
    if (!this.root) return;
    const grid = this.root.querySelector('.dj-grid');
    if (!grid) return;

    const emojis = searchEmojis(this.query, { category: this.activeCategory });
    if (emojis.length === 0) {
      grid.innerHTML = `<div class="dj-empty">No emojis found for "${escapeHtml(this.query)}"</div>`;
      return;
    }

    grid.innerHTML = emojis
      .map((item) => {
        const char = applySkinTone(item, this.activeSkinTone);
        const content = renderEmojiMarkup(char, item.name, this.emojiSet, false, true);
        return `<button
          type="button"
          class="dj-item"
          data-shortcode="${escapeHtml(item.shortcode)}"
          aria-label="${escapeHtml(item.name)}"
          title="${escapeHtml(item.name)} (:${escapeHtml(item.shortcode)}:)"
        >${content}</button>`;
      })
      .join('');
    attachImageFallbacks(grid);
  }

  private updatePreview(): void {
    if (!this.root) return;
    const preview = this.root.querySelector('.dj-preview');
    if (!preview) return;
    if (!this.hoveredEmoji) {
      preview.innerHTML = `<span class="dj-preview-hint">Pick an emoji</span>`;
      return;
    }
    const char = applySkinTone(this.hoveredEmoji, this.activeSkinTone);
    const previewContent = renderEmojiMarkup(char, this.hoveredEmoji.name, this.emojiSet, false);
    preview.innerHTML = `
      <span class="dj-preview-char">${previewContent}</span>
      <span class="dj-preview-meta">
        <strong>${escapeHtml(this.hoveredEmoji.name)}</strong>
        <code>:${escapeHtml(this.hoveredEmoji.shortcode)}:</code>
      </span>
    `;
    attachImageFallbacks(preview);
  }

  private render(): void {
    if (!this.root) return;
    const placeholder = this.getAttribute('search-placeholder') ?? 'Search emojis...';
    const theme = this.getAttribute('theme') ?? 'light';
    const columns = Math.max(4, Math.min(12, Number(this.getAttribute('columns')) || 8));
    const isDark = theme === 'dark';

    const categoriesHtml = [
      `<button type="button" class="dj-tab ${this.activeCategory === 'all' ? 'active' : ''}" data-category="all" title="All">🌐</button>`,
      ...EMOJI_CATEGORIES.map(
        (cat) =>
          `<button type="button" class="dj-tab ${this.activeCategory === cat.id ? 'active' : ''}" data-category="${cat.id}" title="${escapeHtml(cat.label)}">${cat.icon}</button>`,
      ),
    ].join('');

    const skinTonesHtml = (Object.keys(SKIN_TONE_LABELS) as SkinTone[])
      .map(
        (tone) =>
          `<option value="${tone}" ${this.activeSkinTone === tone ? 'selected' : ''}>${SKIN_TONE_LABELS[tone].swatch} ${SKIN_TONE_LABELS[tone].label}</option>`,
      )
      .join('');

    this.root.innerHTML = `
      <style>
        :host {
          display: inline-block;
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          --dj-bg: ${isDark ? '#18181b' : '#ffffff'};
          --dj-surface: ${isDark ? '#27272a' : '#f4f4f5'};
          --dj-border: ${isDark ? '#3f3f46' : '#e4e4e7'};
          --dj-text: ${isDark ? '#fafafa' : '#18181b'};
          --dj-muted: ${isDark ? '#a1a1aa' : '#71717a'};
          --dj-accent: #6366f1;
        }
        .dj-picker {
          width: 320px;
          background: var(--dj-bg);
          color: var(--dj-text);
          border: 1px solid var(--dj-border);
          border-radius: 14px;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        .dj-header {
          padding: 10px;
          display: flex;
          gap: 6px;
          border-bottom: 1px solid var(--dj-border);
        }
        .dj-search {
          flex: 1;
          min-width: 0;
          padding: 7px 10px;
          border-radius: 8px;
          border: 1px solid var(--dj-border);
          background: var(--dj-surface);
          color: var(--dj-text);
          font-size: 13px;
          outline: none;
        }
        .dj-search:focus {
          border-color: var(--dj-accent);
        }
        .dj-tone {
          padding: 6px 8px;
          border-radius: 8px;
          border: 1px solid var(--dj-border);
          background: var(--dj-surface);
          color: var(--dj-text);
          font-size: 13px;
          cursor: pointer;
        }
        .dj-tabs {
          display: flex;
          justify-content: space-between;
          padding: 6px 8px;
          border-bottom: 1px solid var(--dj-border);
          background: var(--dj-surface);
        }
        .dj-tab {
          border: none;
          background: transparent;
          font-size: 16px;
          padding: 4px 6px;
          border-radius: 6px;
          cursor: pointer;
          opacity: 0.7;
          transition: background 0.15s, opacity 0.15s;
        }
        .dj-tab:hover,
        .dj-tab.active {
          opacity: 1;
          background: ${isDark ? '#3f3f46' : '#e4e4e7'};
        }
        .dj-grid {
          display: grid;
          grid-template-columns: repeat(${columns}, 1fr);
          gap: 2px;
          padding: 8px;
          height: 220px;
          overflow-y: auto;
          align-content: start;
        }
        .dj-item {
          border: none;
          background: transparent;
          font-size: 22px;
          padding: 5px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
          font-family: "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif;
          transition: transform 0.1s, background 0.15s;
        }
        .dj-item img.dj-img,
        .dj-preview-char img.dj-img {
          width: 1em;
          height: 1em;
          display: block;
          object-fit: contain;
        }
        .dj-item:hover {
          background: var(--dj-surface);
          transform: scale(1.15);
        }
        .dj-empty {
          grid-column: 1 / -1;
          text-align: center;
          color: var(--dj-muted);
          font-size: 13px;
          padding: 32px 12px;
        }
        .dj-preview {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          min-height: 44px;
          box-sizing: border-box;
          border-top: 1px solid var(--dj-border);
          background: var(--dj-surface);
          font-size: 12px;
        }
        .dj-preview-char {
          font-size: 24px;
          line-height: 1;
        }
        .dj-preview-meta {
          display: flex;
          flex-direction: column;
          gap: 2px;
          overflow: hidden;
        }
        .dj-preview-meta strong {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .dj-preview-meta code {
          color: var(--dj-muted);
          font-size: 11px;
        }
        .dj-preview-hint {
          color: var(--dj-muted);
        }
      </style>
      <div class="dj-picker">
        <div class="dj-header">
          <input class="dj-search" type="search" placeholder="${escapeHtml(placeholder)}" value="${escapeHtml(this.query)}" aria-label="Search emojis" />
          <select class="dj-tone" aria-label="Skin tone">${skinTonesHtml}</select>
        </div>
        <div class="dj-tabs" role="tablist">${categoriesHtml}</div>
        <div class="dj-grid" role="grid"></div>
        <div class="dj-preview"></div>
      </div>
    `;

    this.updateGrid();
    this.updatePreview();

    const searchInput = this.root.querySelector<HTMLInputElement>('.dj-search');
    searchInput?.addEventListener('input', (e) => {
      this.query = (e.target as HTMLInputElement).value;
      this.updateGrid();
    });

    const toneSelect = this.root.querySelector<HTMLSelectElement>('.dj-tone');
    toneSelect?.addEventListener('change', (e) => {
      this.activeSkinTone = (e.target as HTMLSelectElement).value as SkinTone;
      this.updateGrid();
      this.updatePreview();
    });

    this.root.querySelectorAll<HTMLButtonElement>('.dj-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeCategory = (btn.dataset.category as EmojiCategory | 'all') ?? 'all';
        this.root?.querySelectorAll('.dj-tab').forEach((t) => t.classList.remove('active'));
        btn.classList.add('active');
        this.updateGrid();
      });
    });

    const grid = this.root.querySelector('.dj-grid');
    grid?.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.dj-item');
      if (!btn?.dataset.shortcode) return;
      const match = getEmoji(btn.dataset.shortcode);
      if (!match) return;
      const unicode = applySkinTone(match, this.activeSkinTone);
      this.dispatchEvent(
        new CustomEvent<DjEmojiSelectDetail>('dj-emoji-select', {
          detail: { emoji: match, unicode, shortcode: match.shortcode },
          bubbles: true,
          composed: true,
        }),
      );
    });

    grid?.addEventListener('mouseover', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.dj-item');
      if (!btn?.dataset.shortcode) return;
      const match = getEmoji(btn.dataset.shortcode);
      if (match && match !== this.hoveredEmoji) {
        this.hoveredEmoji = match;
        this.updatePreview();
      }
    });
  }
}

/**
 * Register the `<dj-emoji>` custom element safely (idempotent & SSR-safe).
 */
export function defineDjEmoji(tagName = 'dj-emoji'): void {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, DjEmojiElement);
  }
}

/**
 * Register the `<dj-emoji-picker>` custom element safely (idempotent & SSR-safe).
 */
export function defineDjEmojiPicker(tagName = 'dj-emoji-picker'): void {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, DjEmojiPickerElement);
  }
}

/**
 * Register all `dj-emoji` custom elements safely.
 */
export function defineDjEmojiElements(): void {
  defineDjEmoji();
  defineDjEmojiPicker();
}
