// The playground's markup and styles. Every color comes from a Themeform variable, so what you see is
// exactly what the engine generated.
import type { DesignSystem, Mode, SurfaceName } from '@velakit/themeform';

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const STATUSES = ['success', 'warning', 'danger', 'info'];

const SURFACES: readonly (readonly [SurfaceName, string])[] = [
  ['canvas', 'Page'],
  ['raised', 'Card'],
  ['overlay', 'Menu'],
  ['muted', 'Muted'],
];

/** Every surface value by the name its label uses in the markup. */
export function surfaceValues(system: DesignSystem): (readonly [string, string])[] {
  return (['light', 'dark'] as const).flatMap((mode) =>
    SURFACES.map(([name]) => [`${mode}.${name}`, system[mode].surface[name].value] as const),
  );
}

export function renderPanel(system: DesignSystem, mode: Mode): string {
  const swatches = (family: string): string =>
    STEPS.map((step) => `<i style="background:var(--tf-${family}-${step})"></i>`).join('');
  const badges = STATUSES.map(
    (name) =>
      `<span class="tfp-badge" style="background:var(--tf-${name}-subtle);color:var(--tf-${name}-text)">${name}</span>`,
  ).join('');

  const surfaces = SURFACES.map(
    ([name, label]) =>
      `<li style="background:var(--tf-surface-${name})">${label}<code data-surface="${mode}.${name}">${system[mode].surface[name].value}</code></li>`,
  ).join('');

  return `<div class="${mode} tfp-panel">
  <ul class="tfp-surfaces" aria-label="Surfaces">${surfaces}</ul>
  <div class="tfp-scale" aria-hidden="true">${swatches('primary')}</div>
  <div class="tfp-steps" aria-hidden="true">${STEPS.map((step) => `<span>${step}</span>`).join('')}</div>
  <div class="tfp-scale tfp-scale-thin" aria-hidden="true">${swatches('neutral')}</div>
  <div class="tfp-card">
    <p class="tfp-title">Invite your team</p>
    <p class="tfp-muted">Members can edit. <a href="#preview-${mode}">Read about roles</a></p>
    <label class="tfp-field">Email
      <input type="email" placeholder="name@example.com" autocomplete="off" />
    </label>
    <div class="tfp-row">
      <button type="button" class="tfp-solid">Send invite</button>
      <button type="button" class="tfp-subtle">Copy link</button>
      <button type="button" class="tfp-neutral">Preview</button>
      <button type="button" class="tfp-danger">Remove</button>
    </div>
    <div class="tfp-row tfp-states" aria-hidden="true">
      <span class="tfp-solid">Rest</span><span class="tfp-solid tfp-hover">Hover</span><span class="tfp-solid tfp-active">Pressed</span>
      <span class="tfp-subtle">Rest</span><span class="tfp-subtle tfp-hover">Hover</span><span class="tfp-subtle tfp-active">Pressed</span>
    </div>
    <ul class="tfp-list">
      <li class="tfp-selected">Selected member <span>Owner</span></li>
      <li>Another member <span>Editor</span></li>
    </ul>
    <div class="tfp-row">${badges}</div>
  </div>
</div>`;
}

export const SPECIMEN_CSS = `
.tfp-panel .tfp-surfaces{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));list-style:none;padding:0;margin-bottom:1.25rem;border:1px solid var(--tf-border-default);border-radius:.375rem;overflow:hidden}
.tfp-surfaces li{display:grid;padding:.5rem .625rem;font-size:.8125rem;font-weight:550}
.tfp-surfaces li+li{border-left:1px solid var(--tf-border-default)}
.tfp-surfaces code{font-family:var(--sl-font-mono);font-size:.6875rem;font-weight:400;color:var(--tf-content-muted)}
.tfp-panel{padding:1.25rem;border:1px solid var(--tf-border-default);border-radius:.625rem;background:var(--tf-surface-canvas);color:var(--tf-content-default);font-size:.9375rem;line-height:1.5;min-width:0}
.tfp-panel *{margin:0;box-sizing:border-box}
.tfp-scale{display:flex;height:2.75rem;border-radius:.375rem;overflow:hidden}
.tfp-scale i{flex:1}
.tfp-scale-thin{height:.875rem;margin-bottom:1.25rem}
.tfp-steps{display:flex;margin:.25rem 0 .5rem;font-size:.6875rem;color:var(--tf-content-muted);font-variant-numeric:tabular-nums}
.tfp-steps span{flex:1;text-align:center}
.tfp-card{display:grid;gap:1rem;padding:1.25rem;border-radius:.5rem;background:var(--tf-surface-raised);border:1px solid var(--tf-border-default)}
.tfp-title{font-size:1.125rem;font-weight:650;color:var(--tf-content-default)}
.tfp-card .tfp-muted{margin-top:-.75rem;color:var(--tf-content-muted)}
.tfp-card a{color:var(--tf-primary-text);text-decoration:underline;text-underline-offset:.2em}
.tfp-field{display:grid;gap:.375rem;font-weight:550}
.tfp-field input{font:inherit;font-weight:400;width:100%;padding:.5rem .75rem;border-radius:.375rem;border:1px solid var(--tf-border-control);background:var(--tf-surface-canvas);color:var(--tf-content-default)}
.tfp-field input::placeholder{color:var(--tf-content-muted);opacity:1}
.tfp-panel :is(input,button,a):focus-visible{outline:2px solid var(--tf-ring);outline-offset:2px}
.tfp-row{display:flex;flex-wrap:wrap;gap:.5rem}
.tfp-row :is(button,.tfp-solid,.tfp-subtle){font:inherit;font-weight:550;padding:.4375rem .875rem;border-radius:.375rem;border:1px solid transparent;cursor:pointer}
.tfp-states :is(.tfp-solid,.tfp-subtle){font-size:.8125rem;padding:.25rem .625rem;cursor:default}
.tfp-row .tfp-solid{background:var(--tf-primary-solid);color:var(--tf-primary-on-solid);border-color:var(--tf-primary-outline)}
.tfp-row :is(button.tfp-solid:hover,.tfp-solid.tfp-hover){background:var(--tf-primary-solid-hover)}
.tfp-row :is(button.tfp-solid:active,.tfp-solid.tfp-active){background:var(--tf-primary-solid-active)}
.tfp-row .tfp-subtle{background:var(--tf-primary-subtle);color:var(--tf-primary-text)}
.tfp-row :is(button.tfp-subtle:hover,.tfp-subtle.tfp-hover){background:var(--tf-primary-subtle-hover)}
.tfp-row :is(button.tfp-subtle:active,.tfp-subtle.tfp-active){background:var(--tf-primary-subtle-active)}
.tfp-row .tfp-neutral{background:var(--tf-neutral-solid);color:var(--tf-neutral-on-solid)}
.tfp-row .tfp-neutral:hover{background:var(--tf-neutral-solid-hover)}
.tfp-row .tfp-danger{background:var(--tf-danger-solid);color:var(--tf-danger-on-solid)}
.tfp-row .tfp-danger:hover{background:var(--tf-danger-solid-hover)}
.tfp-list{list-style:none;padding:0;border:1px solid var(--tf-border-default);border-radius:.375rem;overflow:hidden}
.tfp-list li{display:flex;justify-content:space-between;gap:1rem;padding:.5rem .75rem}
.tfp-list li+li{border-top:1px solid var(--tf-border-default)}
.tfp-list span{color:var(--tf-content-muted)}
.tfp-list .tfp-selected{background:var(--tf-primary-subtle)}
.tfp-badge{padding:.125rem .5rem;border-radius:.25rem;font-size:.8125rem;font-weight:550}
`;
