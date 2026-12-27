// Runs the engine in the browser on every change and re-themes the page, this site included.
import { type Appearance, type DesignSystem, createDesignSystem } from '@velakit/themeform';
import { siteCss } from '../../lib/site-theme';
import { surfaceValues } from './specimen';

export function describe(system: DesignSystem): string {
  const { contrast, issues, light, source } = system;
  const passed = contrast.filter(({ passes }) => passes).length;
  const label = light.families.primary?.roles.onSolid.value === '#ffffff' ? 'white' : 'dark';
  const { value } = light.surface.muted;
  const isGray = value.slice(1, 3) === value.slice(3, 5) && value.slice(3, 5) === value.slice(5);

  return [
    `${passed} of ${contrast.length} color pairs pass. ${source.primary} takes ${label} text.`,
    ...(isGray ? ['These surfaces are pure gray.'] : []),
    ...issues.map(({ message }) => `Note: ${message}.`),
  ].join(' ');
}

export function mountPlayground(root: HTMLElement): void {
  const picker = root.querySelector<HTMLInputElement>('[data-color]');
  const text = root.querySelector<HTMLInputElement>('[data-hex]');
  const status = root.querySelector<HTMLElement>('[data-status]');
  const style = document.querySelector<HTMLStyleElement>('style[data-theme-css]');
  const presets = root.querySelectorAll<HTMLButtonElement>('[data-preset]');

  if (!picker || !text || !status || !style) {
    return;
  }

  const update = (color: string): void => {
    const appearance = root.querySelector<HTMLInputElement>('[data-appearance]:checked')
      ?.value as Appearance;

    try {
      const system = createDesignSystem({ brand: { primary: color }, appearance });
      const primary = system.source.primary ?? color;

      style.textContent = siteCss(system);
      status.textContent = describe(system);
      picker.value = primary;
      text.removeAttribute('aria-invalid');

      for (const [name, value] of surfaceValues(system)) {
        const output = root.querySelector(`[data-surface="${name}"]`);

        if (output) {
          output.textContent = value;
        }
      }

      for (const button of presets) {
        button.setAttribute('aria-pressed', String(button.dataset.preset === primary));
      }
    } catch {
      // Keep the last valid theme while a hex value is being typed.
      text.setAttribute('aria-invalid', 'true');
      status.textContent = 'Enter a hex color such as #2563eb.';
    }
  };

  const choose = (color: string): void => {
    text.value = color;
    update(color);
  };

  picker.addEventListener('input', () => choose(picker.value));
  text.addEventListener('input', () => update(text.value));

  for (const button of presets) {
    button.addEventListener('click', () => choose(button.dataset.preset ?? ''));
  }

  for (const input of root.querySelectorAll('[data-appearance]')) {
    // The picker always holds the last valid color, even while the text field does not.
    input.addEventListener('change', () => choose(picker.value));
  }
}
