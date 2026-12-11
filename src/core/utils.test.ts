import { describe, expect, it } from 'vitest';
import { EMOJIS } from './data';
import {
  applySkinTone,
  getEmoji,
  getEmojiImageUrl,
  getEmojisByCategory,
  parseShortcodes,
  resolveEmoji,
  searchEmojis,
  toCodePoint,
} from './utils';

describe('dj-emoji core utils', () => {
  it('includes the full Unicode emoji catalog', () => {
    expect(EMOJIS.length).toBeGreaterThan(1800);
    expect(getEmoji('cactus')?.unicode).toBe('🌵');
    expect(getEmoji('saxophone')?.unicode).toBe('🎷');
  });

  it('looks up emojis by shortcode, colon shortcode, alias, or unicode', () => {
    expect(getEmoji('fire')?.unicode).toBe('🔥');
    expect(getEmoji(':fire:')?.unicode).toBe('🔥');
    expect(getEmoji('lit')?.shortcode).toBe('fire');
    expect(getEmoji('🔥')?.shortcode).toBe('fire');
    expect(getEmoji('non_existent_emoji')).toBeUndefined();
  });

  it('applies skin tone modifiers only to supported emojis', () => {
    expect(applySkinTone('wave', 'default')).toBe('👋');
    expect(applySkinTone('wave', 'medium')).toBe('👋🏽');
    expect(applySkinTone('v', 'light')).toBe('✌🏻');
    expect(applySkinTone('fire', 'dark')).toBe('🔥');
  });

  it('searches emojis by query and category', () => {
    const rockets = searchEmojis('space');
    expect(rockets.some((e) => e.shortcode === 'rocket')).toBe(true);

    const food = getEmojisByCategory('food');
    expect(food.length).toBeGreaterThan(0);
    expect(food.every((e) => e.category === 'food')).toBe(true);
  });

  it('parses shortcodes in text', () => {
    expect(parseShortcodes('Ship it :rocket: :tada: :unknown:')).toBe('Ship it 🚀 🎉 :unknown:');
    expect(parseShortcodes('Hi :wave:', 'dark')).toBe('Hi 👋🏿');
  });

  it('resolves unknown strings gracefully', () => {
    expect(resolveEmoji('custom-text')).toEqual({
      unicode: 'custom-text',
      label: 'custom-text',
    });
  });

  it('generates consistent cross-platform SVG URLs and codepoints', () => {
    expect(toCodePoint('❤️')).toBe('2764');
    expect(toCodePoint('🏳️‍🌈')).toBe('1f3f3-fe0f-200d-1f308');
    expect(getEmojiImageUrl('🚀', 'twemoji')).toContain('/1f680.svg');
    expect(getEmojiImageUrl('🚀', 'noto')).toContain('emoji_u1f680.svg');
    expect(getEmojiImageUrl('🚀', 'openmoji')).toContain('/1F680.svg');
    expect(getEmojiImageUrl('🚀', 'native')).toBeNull();
  });
});
