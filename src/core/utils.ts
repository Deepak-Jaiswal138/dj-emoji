import { EMOJIS, SKIN_TONE_MODIFIERS } from './data';
import type {
  DjEmojiConfig,
  EmojiCategory,
  EmojiRecord,
  EmojiSet,
  SearchEmojisOptions,
  SkinTone,
} from './types';

let globalConfig: DjEmojiConfig = {
  set: 'twemoji',
};

/**
 * Configure global defaults for dj-emoji (e.g. emoji set or self-hosted CDN resolver).
 */
export function configureDjEmoji(config: Partial<DjEmojiConfig>): void {
  globalConfig = { ...globalConfig, ...config };
}

/**
 * Get the current global dj-emoji configuration.
 */
export function getDjEmojiConfig(): DjEmojiConfig {
  return globalConfig;
}

/**
 * Convert a Unicode emoji string to its hyphen-separated hex codepoint string.
 * Follows Twemoji rules: strips U+FE0F unless a Zero-Width Joiner (U+200D) is present.
 */
export function toCodePoint(unicode: string, stripFe0fIfNoZwj = true): string {
  const codePoints: string[] = [];
  const hasZwj = unicode.includes('\u200D');

  for (const char of unicode) {
    const cp = char.codePointAt(0);
    if (cp === undefined) continue;
    if (stripFe0fIfNoZwj && !hasZwj && cp === 0xfe0f) continue;
    codePoints.push(cp.toString(16));
  }

  return codePoints.join('-');
}

/**
 * Build a consistent cross-platform SVG URL for a Unicode emoji.
 * Returns `null` when `set` is `'native'`.
 */
export function getEmojiImageUrl(
  unicode: string,
  set: EmojiSet = globalConfig.set,
  customResolver?: (unicode: string, set: EmojiSet) => string,
): string | null {
  if (set === 'native') return null;
  const resolver = customResolver ?? globalConfig.getEmojiUrl;
  if (resolver) return resolver(unicode, set);

  const hex = toCodePoint(unicode, true);
  if (!hex) return null;

  switch (set) {
    case 'twemoji':
      return `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/${hex}.svg`;
    case 'noto':
      return `https://cdn.jsdelivr.net/gh/googlefonts/noto-emoji@main/svg/emoji_u${hex.replace(/-/g, '_')}.svg`;
    case 'openmoji':
      return `https://cdn.jsdelivr.net/npm/openmoji@15.1.0/color/svg/${hex.toUpperCase()}.svg`;
    default:
      return null;
  }
}

const shortcodeMap = new Map<string, EmojiRecord>();
const unicodeMap = new Map<string, EmojiRecord>();

for (const emoji of EMOJIS) {
  shortcodeMap.set(emoji.shortcode.toLowerCase(), emoji);
  unicodeMap.set(emoji.unicode, emoji);
  if (emoji.aliases) {
    for (const alias of emoji.aliases) {
      if (!shortcodeMap.has(alias.toLowerCase())) {
        shortcodeMap.set(alias.toLowerCase(), emoji);
      }
    }
  }
}

/**
 * Strip optional surrounding colons from a shortcode string.
 */
export function normalizeShortcode(input: string): string {
  const trimmed = input.trim().toLowerCase();
  return trimmed.startsWith(':') && trimmed.endsWith(':') && trimmed.length > 2
    ? trimmed.slice(1, -1)
    : trimmed;
}

/**
 * Look up an emoji record by shortcode (with or without colons), alias, or Unicode character.
 */
export function getEmoji(nameOrUnicode: string): EmojiRecord | undefined {
  if (!nameOrUnicode) return undefined;
  const byUnicode = unicodeMap.get(nameOrUnicode.trim());
  if (byUnicode) return byUnicode;
  return shortcodeMap.get(normalizeShortcode(nameOrUnicode));
}

/**
 * Apply a Unicode skin tone modifier to an emoji if supported.
 */
export function applySkinTone(emoji: EmojiRecord | string, skinTone: SkinTone = 'default'): string {
  const modifier = SKIN_TONE_MODIFIERS[skinTone] ?? '';
  if (typeof emoji === 'string') {
    const record = getEmoji(emoji);
    if (!record) return emoji;
    if (!modifier || !record.supportsSkinTone) return record.unicode;
    return insertSkinToneModifier(record.unicode, modifier);
  }
  if (!modifier || !emoji.supportsSkinTone) return emoji.unicode;
  return insertSkinToneModifier(emoji.unicode, modifier);
}

function insertSkinToneModifier(unicode: string, modifier: string): string {
  // Remove trailing variation selector U+FE0F before appending skin tone modifier
  // (e.g. ✌️ -> U+270C U+FE0F becomes U+270C + skinTone)
  const base = unicode.endsWith('\uFE0F') ? unicode.slice(0, -1) : unicode;
  return `${base}${modifier}`;
}

/**
 * Resolve a shortcode or Unicode string into displayable Unicode and accessible label.
 */
export function resolveEmoji(
  nameOrUnicode: string,
  skinTone: SkinTone = 'default',
): { unicode: string; label: string; record?: EmojiRecord } {
  const record = getEmoji(nameOrUnicode);
  if (record) {
    return {
      unicode: applySkinTone(record, skinTone),
      label: record.name,
      record,
    };
  }
  return {
    unicode: nameOrUnicode,
    label: nameOrUnicode,
  };
}

/**
 * Filter emojis by category.
 */
export function getEmojisByCategory(category: EmojiCategory | 'all'): EmojiRecord[] {
  if (category === 'all') return EMOJIS;
  return EMOJIS.filter((item) => item.category === category);
}

/**
 * Search emojis by name, shortcode, aliases, or keywords.
 */
export function searchEmojis(query: string, options: SearchEmojisOptions = {}): EmojiRecord[] {
  const { category = 'all', limit } = options;
  const pool = getEmojisByCategory(category);
  const q = normalizeShortcode(query);

  if (!q) {
    return typeof limit === 'number' ? pool.slice(0, limit) : pool;
  }

  const results = pool.filter((item) => {
    if (item.shortcode.toLowerCase().includes(q)) return true;
    if (item.name.toLowerCase().includes(q)) return true;
    if (item.aliases?.some((a) => a.toLowerCase().includes(q))) return true;
    if (item.keywords.some((k) => k.toLowerCase().includes(q))) return true;
    return false;
  });

  return typeof limit === 'number' ? results.slice(0, limit) : results;
}

/**
 * Replace `:shortcode:` tokens in a string with their Unicode emojis.
 */
export function parseShortcodes(text: string, skinTone: SkinTone = 'default'): string {
  return text.replace(/:([a-zA-Z0-9_+-]+):/g, (match, code: string) => {
    const record = getEmoji(code);
    return record ? applySkinTone(record, skinTone) : match;
  });
}
