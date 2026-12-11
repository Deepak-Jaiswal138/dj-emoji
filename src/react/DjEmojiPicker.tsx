import React, { useMemo, useState } from 'react';
import { EMOJI_CATEGORIES, SKIN_TONE_LABELS } from '../core/data';
import type { EmojiCategory, EmojiRecord, EmojiSet, SkinTone } from '../core/types';
import { applySkinTone, getDjEmojiConfig, getEmojiImageUrl, searchEmojis } from '../core/utils';

export interface DjEmojiPickerProps {
  /** Called when an emoji is clicked */
  onSelect?: (detail: { emoji: EmojiRecord; unicode: string; shortcode: string }) => void;
  /** Initial category filter */
  defaultCategory?: EmojiCategory | 'all';
  /** Initial skin tone */
  defaultSkinTone?: SkinTone;
  /** Cross-platform emoji rendering set (default: 'twemoji') */
  set?: EmojiSet;
  /** Search input placeholder */
  searchPlaceholder?: string;
  /** Visual theme */
  theme?: 'light' | 'dark';
  /** Number of columns in the grid */
  columns?: number;
  /** Optional className */
  className?: string;
  /** Optional inline styles */
  style?: React.CSSProperties;
}

const PickerEmojiGlyph: React.FC<{ unicode: string; label: string; set: EmojiSet }> = ({
  unicode,
  label,
  set,
}) => {
  const [failed, setFailed] = useState(false);
  const url = getEmojiImageUrl(unicode, set);
  if (!url || failed) {
    return <>{unicode}</>;
  }
  return (
    <img
      src={url}
      alt={label}
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
      style={{ width: '1em', height: '1em', display: 'block', objectFit: 'contain' }}
    />
  );
};

export const DjEmojiPicker: React.FC<DjEmojiPickerProps> = ({
  onSelect,
  defaultCategory = 'all',
  defaultSkinTone = 'default',
  set,
  searchPlaceholder = 'Search emojis...',
  theme = 'light',
  columns = 8,
  className,
  style,
}) => {
  const effectiveSet = set ?? getDjEmojiConfig().set;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<EmojiCategory | 'all'>(defaultCategory);
  const [skinTone, setSkinTone] = useState<SkinTone>(defaultSkinTone);
  const [hovered, setHovered] = useState<EmojiRecord | null>(null);

  const emojis = useMemo(() => searchEmojis(query, { category }), [query, category]);
  const isDark = theme === 'dark';

  const palette = {
    bg: isDark ? '#18181b' : '#ffffff',
    surface: isDark ? '#27272a' : '#f4f4f5',
    border: isDark ? '#3f3f46' : '#e4e4e7',
    text: isDark ? '#fafafa' : '#18181b',
    muted: isDark ? '#a1a1aa' : '#71717a',
    activeTab: isDark ? '#3f3f46' : '#e4e4e7',
  };

  const cols = Math.max(4, Math.min(12, columns));

  return (
    <div
      className={className}
      style={{
        width: 320,
        background: palette.bg,
        color: palette.text,
        border: `1px solid ${palette.border}`,
        borderRadius: 14,
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.12)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        ...style,
      }}
    >
      <div
        style={{
          padding: 10,
          display: 'flex',
          gap: 6,
          borderBottom: `1px solid ${palette.border}`,
        }}
      >
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label="Search emojis"
          style={{
            flex: 1,
            minWidth: 0,
            padding: '7px 10px',
            borderRadius: 8,
            border: `1px solid ${palette.border}`,
            background: palette.surface,
            color: palette.text,
            fontSize: 13,
            outline: 'none',
          }}
        />
        <select
          value={skinTone}
          onChange={(e) => setSkinTone(e.target.value as SkinTone)}
          aria-label="Skin tone"
          style={{
            padding: '6px 8px',
            borderRadius: 8,
            border: `1px solid ${palette.border}`,
            background: palette.surface,
            color: palette.text,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          {(Object.keys(SKIN_TONE_LABELS) as SkinTone[]).map((tone) => (
            <option key={tone} value={tone}>
              {SKIN_TONE_LABELS[tone].swatch} {SKIN_TONE_LABELS[tone].label}
            </option>
          ))}
        </select>
      </div>

      <div
        role="tablist"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '6px 8px',
          borderBottom: `1px solid ${palette.border}`,
          background: palette.surface,
        }}
      >
        <button
          type="button"
          onClick={() => setCategory('all')}
          title="All"
          style={{
            border: 'none',
            background: category === 'all' ? palette.activeTab : 'transparent',
            fontSize: 16,
            padding: '4px 6px',
            borderRadius: 6,
            cursor: 'pointer',
            opacity: category === 'all' ? 1 : 0.7,
          }}
        >
          🌐
        </button>
        {EMOJI_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            title={cat.label}
            style={{
              border: 'none',
              background: category === cat.id ? palette.activeTab : 'transparent',
              fontSize: 16,
              padding: '4px 6px',
              borderRadius: 6,
              cursor: 'pointer',
              opacity: category === cat.id ? 1 : 0.7,
            }}
          >
            {cat.icon}
          </button>
        ))}
      </div>

      <div
        role="grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: 2,
          padding: 8,
          height: 220,
          overflowY: 'auto',
          alignContent: 'start',
        }}
      >
        {emojis.length === 0 ? (
          <div
            style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              color: palette.muted,
              fontSize: 13,
              padding: '32px 12px',
            }}
          >
            No emojis found for &ldquo;{query}&rdquo;
          </div>
        ) : (
          emojis.map((item) => {
            const unicode = applySkinTone(item, skinTone);
            return (
              <button
                key={item.shortcode}
                type="button"
                aria-label={item.name}
                title={`${item.name} (:${item.shortcode}:)`}
                onMouseEnter={() => setHovered(item)}
                onFocus={() => setHovered(item)}
                onClick={() =>
                  onSelect?.({
                    emoji: item,
                    unicode,
                    shortcode: item.shortcode,
                  })
                }
                style={{
                  border: 'none',
                  background: 'transparent',
                  fontSize: 22,
                  padding: 5,
                  borderRadius: 8,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                  fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif',
                }}
              >
                <PickerEmojiGlyph unicode={unicode} label={item.name} set={effectiveSet} />
              </button>
            );
          })
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 12px',
          minHeight: 44,
          boxSizing: 'border-box',
          borderTop: `1px solid ${palette.border}`,
          background: palette.surface,
          fontSize: 12,
        }}
      >
        {hovered ? (
          <>
            <span style={{ fontSize: 24, lineHeight: 1 }}>
              <PickerEmojiGlyph
                unicode={applySkinTone(hovered, skinTone)}
                label={hovered.name}
                set={effectiveSet}
              />
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
              <strong style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {hovered.name}
              </strong>
              <code style={{ color: palette.muted, fontSize: 11 }}>:{hovered.shortcode}:</code>
            </span>
          </>
        ) : (
          <span style={{ color: palette.muted }}>Pick an emoji</span>
        )}
      </div>
    </div>
  );
};
