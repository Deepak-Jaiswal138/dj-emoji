import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  EventEmitter,
  Input,
  NgModule,
  Output,
} from '@angular/core';
import type { EmojiCategory, EmojiSet, SkinTone } from '../core/types';
import {
  type DjEmojiSelectDetail,
  defineDjEmojiElements,
} from '../web-component/elements';

/**
 * Registers `<dj-emoji>` and `<dj-emoji-picker>` custom elements for Angular templates.
 */
export function registerDjEmojiWebComponents(): void {
  defineDjEmojiElements();
}

@Component({
  selector: 'dj-emoji-ng',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <dj-emoji
      [attr.name]="name"
      [attr.size]="size ?? null"
      [attr.skin-tone]="skinTone"
      [attr.set]="set ?? null"
      [attr.label]="label ?? null"
      [attr.decorative]="decorative ? '' : null"
    ></dj-emoji>
  `,
})
export class DjEmojiComponent {
  @Input() name = '';
  @Input() size?: number | string;
  @Input() skinTone: SkinTone = 'default';
  @Input() set?: EmojiSet;
  @Input() label?: string;
  @Input() decorative = false;

  constructor() {
    defineDjEmojiElements();
  }
}

@Component({
  selector: 'dj-emoji-picker-ng',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <dj-emoji-picker
      [attr.skin-tone]="skinTone"
      [attr.category]="category"
      [attr.search-placeholder]="searchPlaceholder"
      [attr.theme]="theme"
      [attr.set]="set ?? null"
      [attr.columns]="columns"
      (dj-emoji-select)="onEmojiSelect($event)"
    ></dj-emoji-picker>
  `,
})
export class DjEmojiPickerComponent {
  @Input() skinTone: SkinTone = 'default';
  @Input() category: EmojiCategory | 'all' = 'all';
  @Input() set?: EmojiSet;
  @Input() searchPlaceholder = 'Search emojis...';
  @Input() theme: 'light' | 'dark' = 'light';
  @Input() columns = 8;

  @Output() emojiSelect = new EventEmitter<DjEmojiSelectDetail>();

  constructor() {
    defineDjEmojiElements();
  }

  onEmojiSelect(event: Event): void {
    const customEvent = event as CustomEvent<DjEmojiSelectDetail>;
    if (customEvent.detail) {
      this.emojiSelect.emit(customEvent.detail);
    }
  }
}

@NgModule({
  imports: [DjEmojiComponent, DjEmojiPickerComponent],
  exports: [DjEmojiComponent, DjEmojiPickerComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DjEmojiModule {
  constructor() {
    defineDjEmojiElements();
  }
}

export type { DjEmojiSelectDetail };
