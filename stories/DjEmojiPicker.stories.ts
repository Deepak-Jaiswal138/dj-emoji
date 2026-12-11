import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { EmojiCategory, EmojiSet, SkinTone } from '../src';

interface DjEmojiPickerStoryArgs {
  theme: 'light' | 'dark';
  set: EmojiSet;
  category: EmojiCategory | 'all';
  skinTone: SkinTone;
  columns: number;
  searchPlaceholder: string;
}

const meta: Meta<DjEmojiPickerStoryArgs> = {
  title: 'Components/DjEmojiPicker',
  tags: ['autodocs'],
  argTypes: {
    theme: {
      control: 'inline-radio',
      options: ['light', 'dark'],
    },
    set: {
      control: 'select',
      options: ['twemoji', 'noto', 'openmoji', 'native'],
    },
    category: {
      control: 'select',
      options: ['all', 'smileys', 'people', 'animals', 'food', 'travel', 'activities', 'objects', 'symbols', 'flags'],
    },
    skinTone: {
      control: 'select',
      options: ['default', 'light', 'medium-light', 'medium', 'medium-dark', 'dark'],
    },
    columns: {
      control: { type: 'range', min: 4, max: 12, step: 1 },
    },
    searchPlaceholder: {
      control: 'text',
    },
  },
  render: (args) => {
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'display: flex; flex-direction: column; gap: 12px; align-items: flex-start; font-family: system-ui;';

    const picker = document.createElement('dj-emoji-picker');
    picker.setAttribute('theme', args.theme);
    picker.setAttribute('set', args.set);
    picker.setAttribute('category', args.category);
    picker.setAttribute('skin-tone', args.skinTone);
    picker.setAttribute('columns', String(args.columns));
    picker.setAttribute('search-placeholder', args.searchPlaceholder);

    const output = document.createElement('div');
    output.style.cssText = 'font-size: 13px; color: #52525b; padding: 8px 12px; border-radius: 8px; background: #f4f4f5;';
    output.textContent = 'Click any emoji to inspect the emitted dj-emoji-select event.';

    picker.addEventListener('dj-emoji-select', (event: Event) => {
      const detail = (event as CustomEvent).detail;
      output.textContent = `Selected: ${detail.unicode} (${detail.emoji.name} — :${detail.shortcode}:)`;
    });

    wrapper.appendChild(picker);
    wrapper.appendChild(output);
    return wrapper;
  },
};

export default meta;
type Story = StoryObj<DjEmojiPickerStoryArgs>;

export const Light: Story = {
  args: {
    theme: 'light',
    set: 'twemoji',
    category: 'all',
    skinTone: 'default',
    columns: 8,
    searchPlaceholder: 'Search emojis...',
  },
};

export const Dark: Story = {
  args: {
    theme: 'dark',
    set: 'twemoji',
    category: 'all',
    skinTone: 'default',
    columns: 8,
    searchPlaceholder: 'Search emojis...',
  },
};
