import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const compact = require('emojibase-data/en/compact.json');
const emojibaseShortcodes = require('emojibase-data/en/shortcodes/emojibase.json');

let githubShortcodes = {};
try {
  githubShortcodes = require('emojibase-data/en/shortcodes/github.json');
} catch {
  // Optional
}

const GROUP_TO_CATEGORY = {
  0: 'smileys',
  1: 'people',
  3: 'animals',
  4: 'food',
  5: 'travel',
  6: 'activities',
  7: 'objects',
  8: 'symbols',
  9: 'flags',
};

const EXTRA_ALIASES = {
  '🔥': ['lit', 'hot'],
  '👋': ['hello', 'hi', 'bye'],
  '👍': ['+1', 'like', 'thumbsup'],
  '👎': ['-1', 'dislike', 'thumbsdown'],
  '🚀': ['launch', 'ship'],
  '🎉': ['tada', 'party', 'congrats'],
  '✌️': ['v', 'peace'],
  '❤️': ['heart', 'love'],
  '😂': ['joy', 'laugh', 'lol'],
};

function toTitleCase(str) {
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
}

function toArray(val) {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

const records = [];
const usedShortcodes = new Set();

for (const item of compact) {
  const category = GROUP_TO_CATEGORY[item.group];
  if (!category) continue;

  const primaryList = toArray(emojibaseShortcodes[item.hexcode]);
  const ghList = toArray(githubShortcodes[item.hexcode]);
  const extraList = EXTRA_ALIASES[item.unicode] ?? [];

  const allCodes = [...new Set([...primaryList, ...ghList, ...extraList])]
    .map((s) => String(s).trim().toLowerCase().replace(/[^a-z0-9_+-]/g, '_'))
    .filter(Boolean);

  let shortcode = allCodes[0];
  if (!shortcode) {
    shortcode = item.label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
  }

  // Ensure unique primary shortcode
  if (usedShortcodes.has(shortcode)) {
    const alt = allCodes.find((c) => !usedShortcodes.has(c));
    if (alt) {
      shortcode = alt;
    } else {
      shortcode = `${shortcode}_${item.hexcode.toLowerCase()}`;
    }
  }
  usedShortcodes.add(shortcode);

  const aliases = allCodes.filter((c) => c !== shortcode);
  const keywords = Array.isArray(item.tags) ? item.tags : [];

  const record = {
    unicode: item.unicode,
    name: toTitleCase(item.label),
    shortcode,
    ...(aliases.length > 0 ? { aliases } : {}),
    category,
    keywords,
    ...(Array.isArray(item.skins) && item.skins.length > 0 ? { supportsSkinTone: true } : {}),
  };

  records.push(record);
}

const outPath = path.resolve(process.cwd(), 'src/core/emojis.generated.json');
fs.writeFileSync(outPath, JSON.stringify(records), 'utf8');
console.log(`Generated ${records.length} emojis -> ${outPath}`);
