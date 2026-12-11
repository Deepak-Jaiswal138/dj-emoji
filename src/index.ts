export type {
  DjEmojiConfig,
  EmojiCategory,
  EmojiCategoryMeta,
  EmojiRecord,
  EmojiSet,
  SearchEmojisOptions,
  SkinTone,
} from './core/types';

export {
  EMOJIS,
  EMOJI_CATEGORIES,
  SKIN_TONE_LABELS,
  SKIN_TONE_MODIFIERS,
} from './core/data';

export {
  applySkinTone,
  configureDjEmoji,
  getDjEmojiConfig,
  getEmoji,
  getEmojiImageUrl,
  getEmojisByCategory,
  normalizeShortcode,
  parseShortcodes,
  resolveEmoji,
  searchEmojis,
  toCodePoint,
} from './core/utils';

export {
  DjEmojiElement,
  DjEmojiPickerElement,
  defineDjEmoji,
  defineDjEmojiElements,
  defineDjEmojiPicker,
} from './web-component/elements';
