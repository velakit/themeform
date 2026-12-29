import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL, type Settings, failures } from './settings';

const COLORS = ['#2563eb', '#a6d00b', '#12c46b', '#facc15', '#ffaccb', '#ef4444', '#18181b'];

function Choice<Value extends string>(props: {
  label: string;
  value: Value;
  options: readonly (readonly [Value, string])[];
  onChange: (value: Value) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-xs font-medium text-neutral-600">{props.label}</legend>
      <div className="flex rounded-md border border-neutral-400 bg-white p-0.5">
        {props.options.map(([value, name]) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === props.value}
            onClick={() => props.onChange(value)}
            className="rounded px-2.5 py-1 text-sm text-neutral-700 aria-pressed:bg-neutral-900 aria-pressed:text-white"
          >
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Panel({ settings, mode }: { settings: Settings; mode: 'light' | 'dark' }): ReactNode {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const send = (): void => frame.current?.contentWindow?.postMessage(settings, location.origin);
    const receive = ({ source, data }: MessageEvent): void => {
      if (data === 'ready' && source === frame.current?.contentWindow) {
        send();
      }
    };

    send();
    addEventListener('message', receive);

    return () => removeEventListener('message', receive);
  }, [settings]);

  return (
    <iframe
      ref={frame}
      title={`${mode} mode`}
      src={`?mode=${mode}`}
      className="h-[1240px] w-full rounded-lg border border-neutral-300"
    />
  );
}

export function Shell() {
  const [settings, setSettings] = useState<Settings>(INITIAL);
  const set = (change: Partial<Settings>): void => setSettings((now) => ({ ...now, ...change }));
  const failing = useMemo(() => failures(settings), [settings]);
  const fixable = failing.filter(({ faded }) => !faded);

  return (
    <main className="min-h-screen bg-neutral-100 p-5 text-neutral-900">
      <h1 className="text-xl font-semibold">Themeform on shadcn/ui</h1>
      <p className="mt-1 max-w-3xl text-sm text-neutral-700">
        Unmodified components from the shadcn CLI. Only the CSS variables change.
      </p>
      <div className="my-4 flex flex-wrap items-end gap-4">
        <Choice
          label="Theme"
          value={settings.theme}
          options={[
            ['themeform', 'Themeform'],
            ['stock', 'shadcn default'],
          ]}
          onChange={(theme) => set({ theme })}
        />
        <Choice
          label="Component style"
          value={settings.style}
          options={[
            ['nova', 'nova'],
            ['rhea', 'rhea'],
          ]}
          onChange={(style) => set({ style })}
        />
        {settings.theme === 'themeform' && (
          <>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-neutral-600">Brand color</span>
              <div className="flex h-[34px] items-center gap-1.5">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={color}
                    aria-pressed={color === settings.color}
                    onClick={() => set({ color })}
                    style={{ background: color }}
                    className="size-7 rounded-full border border-neutral-500 aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-neutral-900"
                  />
                ))}
                <input
                  type="color"
                  aria-label="Custom brand color"
                  value={settings.color}
                  onChange={(event) => set({ color: event.target.value })}
                  className="h-8 w-11"
                />
              </div>
            </div>
            <Choice
              label="Primary"
              value={settings.primary}
              options={[
                ['exact', 'Exact'],
                ['readable', 'Readable'],
              ]}
              onChange={(primary) => set({ primary })}
            />
            <Choice
              label="Surfaces"
              value={settings.appearance}
              options={[
                ['neutral', 'Neutral'],
                ['balanced', 'Balanced'],
                ['expressive', 'Expressive'],
              ]}
              onChange={(appearance) => set({ appearance })}
            />
          </>
        )}
      </div>
      <details className="mb-4 rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm">
        <summary data-summary className="cursor-pointer">
          <strong>{fixable.length}</strong> pairings below WCAG AA, plus{' '}
          {failing.length - fixable.length} caused by the components themselves
        </summary>
        <table className="mt-2 w-full text-left text-xs">
          <thead>
            <tr>
              {['Component', 'Mode', 'Foreground', 'Background', 'Ratio', 'Needs', ''].map(
                (name) => (
                  <th key={name} className="py-1 pr-3">
                    {name}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {failing.map((check) => (
              <tr key={`${check.mode} ${check.id}`} className="border-t border-neutral-200">
                <td className="py-1 pr-3">{check.id}</td>
                <td className="pr-3">{check.mode}</td>
                <td className="pr-3 font-mono">{check.foreground}</td>
                <td className="pr-3 font-mono">{check.background}</td>
                <td className="pr-3">{(Math.floor(check.ratio * 100) / 100).toFixed(2)}</td>
                <td className="pr-3">{check.minimum}</td>
                <td>{check.faded ? 'component limit' : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel settings={settings} mode="light" />
        <Panel settings={settings} mode="dark" />
      </div>
    </main>
  );
}
