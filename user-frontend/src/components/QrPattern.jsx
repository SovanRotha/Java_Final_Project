import { useMemo } from 'react';

export default function QrPattern({ text = 'BK1001', size = 120 }) {
  const cells = useMemo(() => {
    const N = 21;
    let seed = 0;
    for (const ch of String(text)) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) >>> 0;
      return (seed >>> 16) & 1;
    };
    const isFinder = (r, c) => {
      for (const [or, oc] of [[0, 0], [0, N - 7], [N - 7, 0]]) {
        const y = r - or;
        const x = c - oc;
        if (y >= -1 && y <= 7 && x >= -1 && x <= 7) {
          if (y < 0 || x < 0 || y > 6 || x > 6) return false;
          if (y === 0 || y === 6 || x === 0 || x === 6) return true;
          return y >= 2 && y <= 4 && x >= 2 && x <= 4;
        }
      }
      return null;
    };
    const out = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const f = isFinder(r, c);
        out.push(f !== null ? f : rand() === 1);
      }
    }
    return out;
  }, [text]);

  return (
    <div
      style={{ width: size, height: size, gridTemplateColumns: 'repeat(21, minmax(0, 1fr))' }}
      className="grid rounded-xl bg-white p-2 shrink-0"
      aria-label={`QR code for ${text}`}
    >
      {cells.map((on, idx) => (
        <span key={idx} className={on ? 'bg-zinc-900' : 'bg-white'} />
      ))}
    </div>
  );
}
