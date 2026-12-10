/**
 * Hold-to-confirm button (HE-11, severity 4). The action fires only after `ms` of continuous
 * press (pointer or Space/Enter). Releasing early cancels. NEVER remove this from gate override
 * (AGENTS.md §2.1).
 */
import { useEffect, useRef, useState } from 'react';

export function HoldToConfirm({ label, disabled, onConfirm, ms = 2000 }: { label: string; disabled?: boolean; onConfirm: () => void; ms?: number }) {
  const [progress, setProgress] = useState(0);
  const start = useRef<number | null>(null);
  const frame = useRef<number | null>(null);

  const stop = () => {
    start.current = null;
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = null;
    setProgress(0);
  };

  const tick = () => {
    if (start.current === null) return;
    const p = Math.min(1, (performance.now() - start.current) / ms);
    setProgress(p);
    if (p >= 1) {
      stop();
      onConfirm();
      return;
    }
    frame.current = requestAnimationFrame(tick);
  };

  const begin = () => {
    if (disabled || start.current !== null) return;
    start.current = performance.now();
    frame.current = requestAnimationFrame(tick);
  };

  useEffect(() => stop, []);

  return (
    <button
      type="button"
      className="btn btn--primary btn--xl btn--block hold-btn"
      disabled={disabled}
      aria-describedby="hold-hint"
      onPointerDown={begin}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') stop();
      }}
      onClick={(e) => e.preventDefault()}
    >
      <span className="fill" style={{ width: `${progress * 100}%` }} aria-hidden="true" />
      <span className="label">{progress > 0 ? `Keep holding… ${Math.ceil((1 - progress) * (ms / 1000) * 10) / 10} s` : label}</span>
    </button>
  );
}
