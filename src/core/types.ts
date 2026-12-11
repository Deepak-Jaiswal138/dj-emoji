export type EmojiCategory =
  | 'smileys'
  | 'people'
  | 'animals'
  | 'food'
  | 'travel'
  | 'activities'
  | 'objects'
  | 'symbols'
  | 'flags';

export type SkinTone = 'default' | 'light' | 'medium-light' | 'medium' | 'medium-dark' | 'dark';

export type EmojiSet = 'twemoji' | 'noto' | 'openmoji' | 'native';

export interface DjEmojiConfig {
  /** Default rendering set across platforms (default: 'twemoji') */
  set: EmojiSet;
  /** Optional custom URL builder or base URL for self-hosted SVG/PNG assets */
  getEmojiUrl?: (unicode: string, set: EmojiSet) => string;
}

export interface EmojiRecord {
  /** Base Unicode character sequence */
  unicode: string;
  /** Human-readable canonical name */
  name: string;
  /** Primary shortcode without colons (e.g. "fire") */
  shortcode: string;
  /** Additional alias shortcodes without colons */
  aliases?: string[];
  /** Category slug */
  category: EmojiCategory;
  /** Search keywords */
  keywords: string[];
  /** Whether this emoji supports Unicode skin tone modifiers */
  supportsSkinTone?: boolean;
}

export interface EmojiCategoryMeta {
  id: EmojiCategory;
  label: string;
  icon: string;
}

export interface SearchEmojisOptions {
  category?: EmojiCategory | 'all';
  limit?: number;
}
