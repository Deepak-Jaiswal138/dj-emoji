import { useMemo } from 'react';
import type { SearchEmojisOptions } from '../core/types';
import { searchEmojis } from '../core/utils';

export { DjEmoji } from './DjEmoji';
export type { DjEmojiProps } from './DjEmoji';
export { DjEmojiPicker } from './DjEmojiPicker';
export type { DjEmojiPickerProps } from './DjEmojiPicker';

/**
 * React hook for memoized emoji search.
 */
export function useEmojiSearch(query: string, options?: SearchEmojisOptions) {
  const category = options?.category;
  const limit = options?.limit;
  return useMemo(() => searchEmojis(query, { category, limit }), [query, category, limit]);
}
