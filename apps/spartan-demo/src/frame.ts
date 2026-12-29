// One mode in its own document, so menus, which render into the body, get it too.
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LumaScreens } from './screens-luma';
import { NovaScreens } from './screens-nova';
import { INITIAL, type Settings, themeCss } from './settings';

@Component({
  selector: 'app-root',
  imports: [LumaScreens, NovaScreens],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (style() === 'nova') {
      <app-nova-screens />
    } @else {
      <app-luma-screens />
    }
  `,
})
export class Frame {
  protected readonly style = signal(INITIAL.style);

  constructor() {
    const mode = new URLSearchParams(location.search).get('mode');
    const theme = document.head.appendChild(document.createElement('style'));

    const apply = (settings: Settings): void => {
      theme.textContent = themeCss(settings);
      this.style.set(settings.style);
    };

    document.documentElement.classList.toggle('dark', mode === 'dark');
    apply(INITIAL);
    addEventListener('message', ({ origin, data }: MessageEvent<Settings>) => {
      if (origin === location.origin && data?.theme) {
        apply(data);
      }
    });
    parent.postMessage('ready', location.origin);
  }
}
