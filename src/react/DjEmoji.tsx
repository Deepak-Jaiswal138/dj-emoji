import React, { useEffect, useState } from 'react';
import type { EmojiSet, SkinTone } from '../core/types';
import { getDjEmojiConfig, getEmojiImageUrl, resolveEmoji } from '../core/utils';

export interface DjEmojiProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Shortcode (e.g. "fire" or ":fire:") or Unicode character */
  name: string;
  /** Font size in px (number) or any CSS length (e.g. "1.5rem") */
  size?: number | string;
  /** Skin tone modifier for supported emojis */
  skinTone?: SkinTone;
  /** Cross-platform emoji rendering set (default: 'twemoji') */
  set?: EmojiSet;
  /** Accessible label override */
  label?: string;
  /** Hide from screen readers when purely decorative */
  decorative?: boolean;
}

export const DjEmoji = React.forwardRef<HTMLSpanElement, DjEmojiProps>(
  (
    {
      name,
      size = '1.25em',
      skinTone = 'default',
      set,
      label,
      decorative = false,
      style,
      ...rest
    },
    ref,
  ) => {
    const { unicode, label: resolvedLabel } = resolveEmoji(name, skinTone);
    const effectiveSet = set ?? getDjEmojiConfig().set;
    const imageUrl = getEmojiImageUrl(unicode, effectiveSet);
    const [imgFailed, setImgFailed] = useState(false);

    useEffect(() => {
      setImgFailed(false);
    }, [imageUrl]);

    const fontSize = typeof size === 'number' ? `${size}px` : size;
    const ariaLabel = label ?? resolvedLabel;

    return (
      <span
        ref={ref}
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : ariaLabel}
        aria-hidden={decorative ? true : undefined}
        title={decorative ? undefined : ariaLabel}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          verticalAlign: 'middle',
          lineHeight: 1,
          userSelect: 'none',
          fontSize,
          fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif',
          ...style,
        }}
        {...rest}
      >
        {imageUrl && !imgFailed ? (
          <img
            src={imageUrl}
            alt={decorative ? '' : ariaLabel}
            draggable={false}
            onError={() => setImgFailed(true)}
            style={{
              width: '1em',
              height: '1em',
              display: 'inline-block',
              verticalAlign: 'middle',
              objectFit: 'contain',
            }}
          />
        ) : (
          unicode
        )}
      </span>
    );
  },
);

DjEmoji.displayName = 'DjEmoji';
