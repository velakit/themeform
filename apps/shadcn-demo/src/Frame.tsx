// One mode in its own document, so menus and tooltips, which render into the body, get it too.
import { useEffect, useState } from 'react';
import { Screens } from './Screens';
import { INITIAL, type Settings, themeCss } from './settings';

export function Frame({ mode }: { mode: 'light' | 'dark' }) {
  const [settings, setSettings] = useState<Settings>(INITIAL);

  useEffect(() => {
    const receive = ({ origin, data }: MessageEvent<Settings>): void => {
      if (origin === location.origin && data?.theme) {
        setSettings(data);
      }
    };

    document.documentElement.classList.toggle('dark', mode === 'dark');
    addEventListener('message', receive);
    parent.postMessage('ready', location.origin);

    return () => removeEventListener('message', receive);
  }, [mode]);

  return (
    <>
      <style>{themeCss(settings)}</style>
      <Screens key={settings.style} style={settings.style} mode={mode} />
    </>
  );
}
