/**
 * Feedback and system-state components: skeletons, toasts (with undo), busy buttons, offline
 * banner and an error boundary. Patterns: NN/g skeleton screens (layout-shaped placeholders,
 * shown ≥ ~300 ms so they don't flash), immediate feedback for every action, undo for reversible
 * actions (safety-critical ones keep their confirm step), plain-language errors (HE-05).
 */
import { Component, createContext, useCallback, useContext, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import { cx } from './components.tsx';
import { AlertIcon, CheckIcon, InfoIcon, XIcon } from './icons.tsx';

/* ---------- Skeletons ---------- */

export function Skeleton({ w = '100%', h = 16, r = 8, className }: { w?: number | string; h?: number | string; r?: number; className?: string }) {
  return <span className={cx('skeleton', 'skeleton--block', className)} style={{ width: w, height: h, borderRadius: r }} aria-hidden="true" />;
}

/** Placeholder shaped like a KPI card. */
export function SkeletonKpi() {
  return (
    <div className="card kpi" aria-hidden="true">
      <Skeleton w="45%" h={14} />
      <Skeleton w="70%" h={36} r={10} />
      <Skeleton w="60%" h={12} />
    </div>
  );
}

/** Placeholder shaped like a table: header + n rows. */
export function SkeletonTable({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="card" aria-hidden="true" style={{ overflow: 'hidden' }}>
      <div className="skeleton-row skeleton-row--head" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols }, (_, i) => (
          <Skeleton key={i} w="55%" h={12} />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="skeleton-row" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols }, (_, c) => (
            <Skeleton key={c} w={c === 0 ? '80%' : `${50 + ((r * 7 + c * 13) % 40)}%`} h={14} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Placeholder card with a title and a few lines (or an image block). */
export function SkeletonCard({ lines = 4, media = false, height }: { lines?: number; media?: boolean; height?: number }) {
  return (
    <div className="card card--pad" aria-hidden="true" style={{ display: 'grid', gap: 14, alignContent: 'start', minHeight: height }}>
      <Skeleton w="40%" h={18} />
      {media && <Skeleton h={0} className="skeleton--media" r={14} />}
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} w={`${90 - ((i * 17) % 35)}%`} h={14} />
      ))}
    </div>
  );
}

/** Screen-reader announcement + container for a loading region. */
export function LoadingRegion({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" style={{ display: 'contents' }}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/**
 * Mock-mode latency: `true` for `ms` after mount (and whenever `key` changes), so skeletons are
 * visible while the app runs on mock data. TODO(api): replace with the query's real loading state,
 * keeping a ~300 ms minimum display so fast responses don't flash a skeleton.
 */
export function useMockLatency(ms = 650, key?: unknown): boolean {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
  }, [ms, key]);
  return loading;
}

/* ---------- Toasts ---------- */

type Tone = 'ok' | 'info' | 'warning' | 'fault';
interface ToastItem {
  id: number;
  message: string;
  tone: Tone;
  action?: { label: string; onClick: () => void };
}
interface ToastApi {
  show: (message: string, opts?: { tone?: Tone; action?: { label: string; onClick: () => void }; duration?: number }) => void;
}
const ToastContext = createContext<ToastApi>({ show: () => undefined });

/** Wrap an app once; then call `useToast().show('Saved')` anywhere. Toasts stack bottom-right and auto-dismiss. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const dismiss = useCallback((id: number) => setItems((xs) => xs.filter((x) => x.id !== id)), []);
  const show = useCallback<ToastApi['show']>(
    (message, opts = {}) => {
      const id = ++seq.current;
      setItems((xs) => [...xs.slice(-2), { id, message, tone: opts.tone ?? 'ok', action: opts.action }]);
      setTimeout(() => dismiss(id), opts.duration ?? (opts.action ? 6000 : 3500));
    },
    [dismiss]
  );
  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={cx('toast', `toast--${t.tone}`)}>
            <span className="toast__icon" aria-hidden="true">
              {t.tone === 'ok' ? <CheckIcon size={18} /> : t.tone === 'info' ? <InfoIcon size={18} /> : <AlertIcon size={18} />}
            </span>
            <span className="toast__msg">{t.message}</span>
            {t.action && (
              <button
                type="button"
                className="toast__action"
                onClick={() => {
                  t.action?.onClick();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
            <button type="button" className="toast__close" aria-label="Dismiss" onClick={() => dismiss(t.id)}>
              <XIcon size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export function useToast(): ToastApi {
  return useContext(ToastContext);
}

/**
 * Runs an async action with a busy flag so the button can show "Sending notice…" and can't be
 * double-submitted. In mock mode `fakeMs` simulates the request.
 */
export function useBusy() {
  const [busy, setBusy] = useState<string | null>(null);
  const run = useCallback(async (key: string, fn: () => void | Promise<void>, fakeMs = 900) => {
    setBusy(key);
    try {
      await new Promise((r) => setTimeout(r, fakeMs));
      await fn();
    } finally {
      setBusy(null);
    }
  }, []);
  return { busy, run };
}

/** Inline spinner for busy buttons (decorative; the button text carries the meaning). */
export function Spinner({ size = 16 }: { size?: number }) {
  return <span className="spinner" style={{ width: size, height: size }} aria-hidden="true" />;
}

/* ---------- Offline banner ---------- */

/** Shows a warning strip when the browser goes offline; the screen keeps its last data (NFR-02, HE-01). */
export function OfflineBanner({ lastUpdated }: { lastUpdated?: string }) {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  if (online) return null;
  return (
    <div className="offline" role="alert">
      <AlertIcon size={18} /> You're offline. Showing the last data{lastUpdated ? ` from ${lastUpdated}` : ''}. Changes will be sent when the connection is
      back.
    </div>
  );
}

/* ---------- Error boundary ---------- */

interface EBState {
  error: Error | null;
}
/** Catches render errors in a screen and shows a plain-language fallback instead of a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: unknown }, EBState> {
  state: EBState = { error: null };
  static getDerivedStateFromError(error: Error): EBState {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    // TODO(observability): send to error tracking with PII stripped (SECURITY.md).
    void error;
    void info;
  }
  componentDidUpdate(prev: { resetKey?: unknown }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="card empty" role="alert" style={{ padding: 48 }}>
        <AlertIcon size={32} />
        <h2 className="card-title">This screen couldn't load.</h2>
        <p>Nothing was lost. Try again, and if it keeps happening, tell the system administrator.</p>
        <button type="button" className="btn btn--primary" onClick={() => this.setState({ error: null })}>
          Try again
        </button>
      </div>
    );
  }
}
