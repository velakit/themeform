import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { INITIAL, type Settings, failures } from './settings';

interface Choice {
  key: 'theme' | 'style' | 'primary' | 'appearance';
  label: string;
  options: readonly (readonly [value: string, name: string])[];
}

const BASE: readonly Choice[] = [
  {
    key: 'theme',
    label: 'Theme',
    options: [
      ['themeform', 'Themeform'],
      ['stock', 'Spartan default'],
    ],
  },
  {
    key: 'style',
    label: 'Component style',
    options: [
      ['nova', 'nova'],
      ['luma', 'luma'],
    ],
  },
];
const GENERATED: readonly Choice[] = [
  {
    key: 'primary',
    label: 'Primary',
    options: [
      ['exact', 'Exact'],
      ['readable', 'Readable'],
    ],
  },
  {
    key: 'appearance',
    label: 'Surfaces',
    options: [
      ['neutral', 'Neutral'],
      ['balanced', 'Balanced'],
      ['expressive', 'Expressive'],
    ],
  },
];

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.html',
})
export class Shell {
  protected readonly colors = [
    '#2563eb',
    '#a6d00b',
    '#12c46b',
    '#facc15',
    '#ffaccb',
    '#ef4444',
    '#18181b',
  ];

  protected readonly settings = signal<Settings>(INITIAL);

  protected readonly choices = computed(() =>
    this.settings().theme === 'themeform' ? [...BASE, ...GENERATED] : BASE,
  );

  protected readonly failing = computed(() => failures(this.settings()));

  protected readonly fixable = computed(() => this.failing().filter(({ faded }) => !faded).length);

  protected readonly modes = ['light', 'dark'].map((name) => ({
    name,
    url: inject(DomSanitizer).bypassSecurityTrustResourceUrl(`?mode=${name}`),
  }));

  constructor() {
    const send = (): void => {
      const settings = this.settings();

      for (const frame of document.querySelectorAll('iframe')) {
        frame.contentWindow?.postMessage(settings, location.origin);
      }
    };

    addEventListener('message', ({ origin, data }: MessageEvent) => {
      if (origin === location.origin && data === 'ready') {
        send();
      }
    });
    effect(send);
  }

  protected set(change: Partial<Settings>): void {
    this.settings.update((now) => ({ ...now, ...change }));
  }

  protected choose(key: Choice['key'], value: string): void {
    this.set({ [key]: value });
  }

  protected floor(ratio: number): string {
    return (Math.floor(ratio * 100) / 100).toFixed(2);
  }
}
