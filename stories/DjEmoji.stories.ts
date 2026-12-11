import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { EMOJI_CATEGORIES, EMOJIS, parseShortcodes } from '../src';
import type { EmojiSet, SkinTone } from '../src';

interface DjEmojiStoryArgs {
  name: string;
  size: string;
  skinTone: SkinTone;
  set: EmojiSet;
  label: string;
  decorative: boolean;
}

const meta: Meta<DjEmojiStoryArgs> = {
  title: 'Components/DjEmoji',
  tags: ['autodocs'],
  argTypes: {
    name: {
      control: 'text',
      description: 'Shortcode (e.g. "fire", ":rocket:") or Unicode emoji',
    },
    size: {
      control: 'text',
      description: 'Font size in px or CSS units (e.g. "32", "2rem")',
    },
    skinTone: {
      control: 'select',
      options: ['default', 'light', 'medium-light', 'medium', 'medium-dark', 'dark'],
    },
    set: {
      control: 'select',
      options: ['twemoji', 'noto', 'openmoji', 'native'],
      description: 'Consistent cross-platform SVG set or OS native',
    },
    label: {
      control: 'text',
      description: 'Accessible aria-label override',
    },
    decorative: {
      control: 'boolean',
      description: 'Mark as decorative (aria-hidden="true")',
    },
  },
  render: (args) => {
    const el = document.createElement('dj-emoji');
    el.setAttribute('name', args.name);
    if (args.size) el.setAttribute('size', args.size);
    if (args.skinTone) el.setAttribute('skin-tone', args.skinTone);
    if (args.set) el.setAttribute('set', args.set);
    if (args.label) el.setAttribute('label', args.label);
    if (args.decorative) el.setAttribute('decorative', '');
    return el;
  },
};

export default meta;
type Story = StoryObj<DjEmojiStoryArgs>;

export const Playground: Story = {
  args: {
    name: 'fire',
    size: '48',
    skinTone: 'default',
    set: 'twemoji',
    label: '',
    decorative: false,
  },
};

export const CrossPlatformSets: Story = {
  render: () => {
    const container = document.createElement('div');
    container.style.cssText = 'display: flex; align-items: center; gap: 24px; padding: 12px;';
    const sets: EmojiSet[] = ['twemoji', 'noto', 'openmoji', 'native'];
    for (const set of sets) {
      const item = document.createElement('div');
      item.style.cssText = 'display: flex; flex-direction: column; align-items: center; gap: 8px; font-family: system-ui; font-size: 12px; color: #52525b;';
      item.innerHTML = `
        <div style="display: flex; gap: 8px;">
          <dj-emoji name="fire" size="36" set="${set}"></dj-emoji>
          <dj-emoji name="rocket" size="36" set="${set}"></dj-emoji>
          <dj-emoji name="joy" size="36" set="${set}"></dj-emoji>
        </div>
        <span>${set}</span>
      `;
      container.appendChild(item);
    }
    return container;
  },
};

export const Sizes: Story = {
  render: () => {
    const container = document.createElement('div');
    container.style.cssText = 'display: flex; align-items: center; gap: 16px; padding: 12px;';
    for (const size of ['16', '24', '36', '48', '64']) {
      const item = document.createElement('div');
      item.style.cssText = 'display: flex; flex-direction: column; align-items: center; gap: 6px; font-family: system-ui; font-size: 12px; color: #52525b;';
      item.innerHTML = `<dj-emoji name="rocket" size="${size}"></dj-emoji><span>${size}px</span>`;
      container.appendChild(item);
    }
    return container;
  },
};

export const SkinTones: Story = {
  render: () => {
    const container = document.createElement('div');
    container.style.cssText = 'display: flex; align-items: center; gap: 16px; padding: 12px;';
    const tones: SkinTone[] = ['default', 'light', 'medium-light', 'medium', 'medium-dark', 'dark'];
    for (const tone of tones) {
      const item = document.createElement('div');
      item.style.cssText = 'display: flex; flex-direction: column; align-items: center; gap: 6px; font-family: system-ui; font-size: 12px; color: #52525b;';
      item.innerHTML = `<dj-emoji name="wave" size="40" skin-tone="${tone}"></dj-emoji><span>${tone}</span>`;
      container.appendChild(item);
    }
    return container;
  },
};

export const ShortcodeParser: Story = {
  render: () => {
    const container = document.createElement('div');
    container.style.cssText = 'font-family: system-ui; font-size: 16px; line-height: 1.6; padding: 12px;';
    const sample = 'Shipping dj-emoji v0.1.0 :rocket: :tada: Works in React :atom: Next.js, Angular, and everywhere else :fire: :heart:';
    container.innerHTML = `
      <div style="color: #71717a; font-size: 13px; margin-bottom: 6px;">Input: <code>${sample}</code></div>
      <div style="font-size: 20px;">${parseShortcodes(sample)}</div>
    `;
    return container;
  },
};

export const AllCategories: Story = {
  render: () => {
    const container = document.createElement('div');
    container.style.cssText = 'display: flex; flex-direction: column; gap: 16px; font-family: system-ui; max-width: 680px;';
    for (const cat of EMOJI_CATEGORIES) {
      const section = document.createElement('div');
      const items = EMOJIS.filter((e) => e.category === cat.id);
      section.innerHTML = `
        <h4 style="margin: 0 0 8px; font-size: 13px; color: #52525b;">${cat.icon} ${cat.label} (${items.length})</h4>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          ${items.map((e) => `<dj-emoji name="${e.shortcode}" size="28"></dj-emoji>`).join('')}
        </div>
      `;
      container.appendChild(section);
    }
    return container;
  },
};
