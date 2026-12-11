# dj-emoji

Framework-agnostic emoji library with Web Components (`<dj-emoji>`, `<dj-emoji-picker>`), React / Next.js (`DjEmoji`, `DjEmojiPicker`), and Angular (`DjEmojiComponent`, `DjEmojiPickerComponent`, `DjEmojiModule`) support.

## Development Preview (Storybook)

```bash
npm run storybook
```

## Usage

### Web Components (HTML, Vue, Svelte, Astro, Vanilla JS)

```ts
import 'dj-emoji/web-component';
```

```html
<dj-emoji name="fire" size="32"></dj-emoji>
<dj-emoji name="wave" size="32" skin-tone="medium"></dj-emoji>
<dj-emoji-picker theme="light"></dj-emoji-picker>
```

### React & Next.js (App Router & Pages Router)

```tsx
import { DjEmoji, DjEmojiPicker } from 'dj-emoji/react';

export function Example() {
  return (
    <div>
      <DjEmoji name="rocket" size={28} />
      <DjEmojiPicker onSelect={(e) => console.log(e.unicode, e.shortcode)} />
    </div>
  );
}
```

### Angular

```ts
import { Component } from '@angular/core';
import { DjEmojiComponent, DjEmojiPickerComponent } from 'dj-emoji/angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DjEmojiComponent, DjEmojiPickerComponent],
  template: `
    <dj-emoji-ng name="sparkles" [size]="28"></dj-emoji-ng>
    <dj-emoji-picker-ng (emojiSelect)="onSelect($event)"></dj-emoji-picker-ng>
  `,
})
export class AppComponent {
  onSelect(event: { unicode: string; shortcode: string }) {
    console.log(event);
  }
}
```

### Core Utilities

```ts
import { getEmoji, searchEmojis, parseShortcodes, applySkinTone } from 'dj-emoji';

parseShortcodes('Hello :wave: :fire:'); // "Hello 👋 🔥"
searchEmojis('rocket'); // [{ unicode: '🚀', name: 'Rocket', shortcode: 'rocket', ... }]
applySkinTone('wave', 'medium-dark'); // "👋🏾"
```
