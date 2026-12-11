import rawEmojis from './emojis.generated.json';
import type { EmojiCategoryMeta, EmojiRecord, SkinTone } from './types';

export const EMOJIS: EmojiRecord[] = rawEmojis as EmojiRecord[];

export const SKIN_TONE_MODIFIERS: Record<SkinTone, string> = {
  default: '',
  light: '\u{1F3FB}',
  'medium-light': '\u{1F3FC}',
  medium: '\u{1F3FD}',
  'medium-dark': '\u{1F3FE}',
  dark: '\u{1F3FF}',
};

export const SKIN_TONE_LABELS: Record<SkinTone, { label: string; swatch: string }> = {
  default: { label: 'Default', swatch: '✋' },
  light: { label: 'Light', swatch: '✋🏻' },
  'medium-light': { label: 'Medium-Light', swatch: '✋🏼' },
  medium: { label: 'Medium', swatch: '✋🏽' },
  'medium-dark': { label: 'Medium-Dark', swatch: '✋🏾' },
  dark: { label: 'Dark', swatch: '✋🏿' },
};

export const EMOJI_CATEGORIES: EmojiCategoryMeta[] = [
  { id: 'smileys', label: 'Smileys & Emotion', icon: '😀' },
  { id: 'people', label: 'People & Body', icon: '👋' },
  { id: 'animals', label: 'Animals & Nature', icon: '🌿' },
  { id: 'food', label: 'Food & Drink', icon: '🍕' },
  { id: 'travel', label: 'Travel & Places', icon: '🚀' },
  { id: 'activities', label: 'Activities', icon: '🎉' },
  { id: 'objects', label: 'Objects', icon: '💡' },
  { id: 'symbols', label: 'Symbols', icon: '❤️' },
  { id: 'flags', label: 'Flags', icon: '🏁' },
];
