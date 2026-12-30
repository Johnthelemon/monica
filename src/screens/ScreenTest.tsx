import { useEffect, useState } from 'react';
import { goBack } from '../lib/router';

/*
 * Measures how iOS reports the screen in the home-screen app, to find out why
 * a gap stays below fixed bars (feedback.md F-06, F-09). Each coloured line
 * marks where a different way of measuring thinks the bottom is.
 */

function cssValue(expr: string): number {
  const el = document.createElement('div');
  el.style.cssText = `position:fixed;top:0;left:0;width:1px;height:${expr};visibility:hidden`;
  document.body.appendChild(el);
  const h = el.getBoundingClientRect().height;
  el.remove();
  return Math.round(h);
}

const LINES: { label: string; color: string; expr: string }[] = [
  { label: '100vh', color: '#ff4d4d', expr: '100vh' },
  { label: '100dvh', color: '#4dd2ff', expr: '100dvh' },
  { label: '100lvh', color: '#7dff4d', expr: '100lvh' },
  { label: '100svh', color: '#ffd84d', expr: '100svh' },
];

export function ScreenTest() {
  const [values, setValues] = useState<Record<string, string | number>>({});

  useEffect(() => {
    const measure = () =>
      setValues({
        'innerHeight': window.innerHeight,
        'screen.height': window.screen.height,
        'visualViewport': Math.round(window.visualViewport?.height ?? 0),
        'clientHeight': document.documentElement.clientHeight,
        'safe-top': cssValue('env(safe-area-inset-top)'),
        'safe-bottom': cssValue('env(safe-area-inset-bottom)'),
        ...Object.fromEntries(LINES.map((l) => [l.label, cssValue(l.expr)])),
        'standalone': String((navigator as Navigator & { standalone?: boolean }).standalone ?? false),
      });
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return (
    <div className="screen-test">
      {LINES.map((l) => (
        <div key={l.label} className="screen-test-line" style={{ top: `calc(${l.expr} - 3px)`, background: l.color }}>
          <span style={{ color: l.color }}>{l.label}</span>
        </div>
      ))}
      <div className="screen-test-fixed">fixed bottom: 0</div>
      <div className="screen-test-body">
        <h2>Bildschirm-Test</h2>
        <p>Mach bitte einen Screenshot von dieser Seite und leg ihn in den Ordner „screenshots“.</p>
        <table>
          <tbody>
            {Object.entries(values).map(([k, v]) => (
              <tr key={k}>
                <td>{k}</td>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="btn-secondary" onClick={() => goBack()}>
          Zurück
        </button>
      </div>
    </div>
  );
}
