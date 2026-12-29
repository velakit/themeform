// One HTML file that shows a theme without a server or network requests (CONTRACT §10).

import { basename } from 'node:path';
import type { DesignSystem, Mode } from '../index.js';
import { toCss } from '../index.js';
import { EXACT_PRIMARY, MARKER, type OutputPlan, type Project } from './project.js';

const MODES: readonly Mode[] = ['light', 'dark'];
const SURFACES = [
  ['canvas', 'Page'],
  ['raised', 'Card'],
  ['overlay', 'Menu'],
  ['muted', 'Muted'],
] as const;

const escape = (text: string): string => text.replaceAll(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const ratio = (value: number): string => (Math.floor(value * 100) / 100).toFixed(2);
const title = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);

function family(system: DesignSystem, mode: Mode, name: string): string {
  const { scale } = system[mode].families[name] as DesignSystem['light']['families'][string];
  const v = (token: string): string => `var(--tf-${name}-${token})`;
  const chip = (background: string, color: string, label: string): string =>
    `<span class="chip" style="background:${v(background)};color:${v(color)};border-color:${v(background.startsWith('solid') ? 'outline' : background)}">${label}</span>`;
  const steps = Object.entries(scale)
    .map(
      ([step, hex]) =>
        `<li><i style="background:${hex}"></i><b>${step}</b><code>${hex}</code></li>`,
    )
    .join('');

  return `<section class="family">
<h3>${escape(title(name))} <code>${system.source[name]}</code></h3>
<ol class="scale">${steps}</ol>
<p class="row">${chip('solid', 'on-solid', 'Solid')}${chip('solid-hover', 'on-solid', 'Hover')}${chip('solid-active', 'on-solid', 'Pressed')}${chip('subtle', 'text', 'Subtle')}${chip('subtle-hover', 'text', 'Hover')}${chip('subtle-active', 'text', 'Pressed')}<span class="link" style="color:${v('text')}">Text</span></p>
</section>`;
}

/** The kit's variables, which are not always Themeform's roles. */
function kitVariables({ path, kit }: OutputPlan, mode: Mode): string {
  const items = Object.entries(kit?.values[mode] ?? {})
    .map(
      ([name, hex]) =>
        `<li><i style="background:${hex}"></i>${escape(name)} <code>${hex}</code></li>`,
    )
    .join('');

  return (
    items &&
    `<section class="family">
<h3>${kit?.name} variables <code>${escape(basename(path))}</code></h3>
<ul class="kit">${items}</ul>
</section>`
  );
}

function panel({ system, outputs }: Project, mode: Mode): string {
  const theme = system[mode];
  const surfaces = SURFACES.map(
    ([name, label]) =>
      `<li style="background:var(--tf-surface-${name})">${label}<code>${theme.surface[name].value}</code></li>`,
  ).join('');

  return `<article class="${mode} panel" aria-label="${title(mode)} mode">
<h2>${title(mode)}</h2>
<ul class="surfaces">${surfaces}</ul>
<div class="card">
<h3>Invite your team</h3>
<p class="muted">Members can edit. <a href="#top">Read about roles</a></p>
<label>Email <input type="email" placeholder="name@example.com" autocomplete="off"></label>
<p class="row"><button class="primary">Send invite</button><button class="subtle">Copy link</button><button class="danger">Remove</button></p>
</div>
${Object.keys(theme.families)
  .map((name) => family(system, mode, name))
  .join('\n')}
${outputs.map((output) => kitVariables(output, mode)).join('')}
</article>`;
}

function report({ system, outputs }: Project): string {
  const failing = system.contrast.filter(({ passes }) => !passes);
  const rows = [
    ...failing.map((pair) => ({ ...pair, where: 'Themeform' })),
    ...outputs.flatMap((output) =>
      output.failing.map((check) => ({
        ...check,
        where: `${output.kit?.name} ${check.id}`,
      })),
    ),
  ].map(
    (row) =>
      `<tr><td>${escape(row.where)}</td><td>${row.mode}</td><td><code>${escape(row.foreground)}</code></td><td><code>${escape(row.background)}</code></td><td>${ratio(row.ratio)}</td><td>${row.minimum}</td></tr>`,
  );
  const notes = system.issues
    .filter(({ severity }) => severity === 'warning')
    .map(({ message }) => `<p>${escape(message)}</p>`)
    .join('');
  const broken = outputs.filter((output) => output.failing.length > 0);
  const isBrand = broken.length > 0 && broken.every(({ exactPrimary }) => exactPrimary);
  const hints = isBrand ? `<p>${escape(EXACT_PRIMARY)}</p>` : '';
  const count = outputs.reduce((sum, output) => sum + output.faded, 0);
  const faded =
    count === 0
      ? ''
      : `<p>${count} ${rows.length > 0 ? 'more pairs' : 'pairs'} fall short only because a component fades the color itself.</p>`;
  const table =
    rows.length === 0
      ? '<p>The theme causes no color pair below WCAG AA.</p>'
      : `<details><summary>${rows.length} color ${rows.length === 1 ? 'pair is' : 'pairs are'} below WCAG AA</summary><div class="scroll"><table><thead><tr><th>Where</th><th>Mode</th><th>Color</th><th>Background</th><th>Contrast</th><th>Needs</th></tr></thead><tbody>${rows.join('')}</tbody></table></div></details>`;

  return `<section class="report"><h2>Contrast</h2>${table}${hints}${faded}${notes}</section>`;
}

const CSS = `
*{box-sizing:border-box;margin:0}
body{padding:1.5rem;background:#f4f4f5;color:#18181b;font:15px/1.5 system-ui,sans-serif}
h1{font-size:1.375rem;letter-spacing:-.02em}
h2{font-size:1.125rem}h3{font-size:1rem}
code{font:12px ui-monospace,monospace}
.panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,34rem),1fr));gap:1rem;margin-top:1rem}
.panel{display:grid;gap:1.25rem;align-content:start;min-width:0;padding:1.25rem;border:1px solid var(--tf-border-default);border-radius:.75rem;background:var(--tf-surface-canvas);color:var(--tf-content-default)}
.panel code,.muted{color:var(--tf-content-muted)}
.surfaces{display:grid;grid-template-columns:repeat(4,1fr);padding:0;list-style:none;border:1px solid var(--tf-border-default);border-radius:.5rem;overflow:hidden}
.surfaces li{display:grid;padding:.5rem .625rem}
.card{display:grid;gap:.875rem;padding:1.25rem;border:1px solid var(--tf-border-default);border-radius:.5rem;background:var(--tf-surface-raised)}
.card a{color:var(--tf-primary-text)}
label{display:grid;gap:.25rem;font-weight:600}
input{width:100%;padding:.5rem .75rem;border:1px solid var(--tf-border-control);border-radius:.375rem;background:var(--tf-surface-canvas);color:inherit;font:inherit;font-weight:400}
input::placeholder{color:var(--tf-content-muted);opacity:1}
.panel :focus-visible{outline:2px solid var(--tf-ring);outline-offset:2px}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}
button,.chip{padding:.375rem .75rem;border:1px solid transparent;border-radius:.375rem;font:inherit;font-weight:600}
.chip{padding:.125rem .5rem;font-size:13px}
.link{font-size:13px;font-weight:600;text-decoration:underline}
.primary{background:var(--tf-primary-solid);color:var(--tf-primary-on-solid);border-color:var(--tf-primary-outline)}
.primary:hover{background:var(--tf-primary-solid-hover)}
.subtle{background:var(--tf-primary-subtle);color:var(--tf-primary-text)}
.subtle:hover{background:var(--tf-primary-subtle-hover)}
.danger{background:var(--tf-danger-solid);color:var(--tf-danger-on-solid);border-color:var(--tf-danger-outline)}
.danger:hover{background:var(--tf-danger-solid-hover)}
.family{display:grid;gap:.5rem}
.scale{display:grid;grid-template-columns:repeat(11,1fr);padding:0;list-style:none}
.scale li{display:grid;justify-items:center;min-width:0;font-size:12px}
.scale i{width:100%;height:2.25rem}
.scale b{font-weight:500}
.scale code{font-size:10px}
.kit{display:grid;grid-template-columns:repeat(auto-fill,minmax(15rem,1fr));gap:.25rem 1rem;padding:0;list-style:none;font-size:13px}
.kit li{display:flex;align-items:center;gap:.5rem}
.kit i{width:1.25rem;height:1.25rem;border:1px solid var(--tf-border-control);border-radius:.25rem}
.report{margin-top:1rem;padding:1.25rem;border:1px solid #d4d4d8;border-radius:.75rem;background:#fff}
summary{cursor:pointer}
.scroll{overflow-x:auto}
table{margin:.75rem 0;border-collapse:collapse}
th,td{padding:.25rem 1rem .25rem 0;text-align:left;font-size:13px}
@media(max-width:44rem){.scale code{display:none}}
`;

export function renderPreview(project: Project): string {
  const { system } = project;

  return `<!-- ${MARKER} Safe to delete. -->
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>Theme preview</title>
<style>${toCss(system)}${CSS}</style>
</head>
<body id="top">
<h1>Theme preview</h1>
${report(project)}
<main class="panels">
${MODES.map((mode) => panel(project, mode)).join('\n')}
</main>
</body>
</html>
`;
}
