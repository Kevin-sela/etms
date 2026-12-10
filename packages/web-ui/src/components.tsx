/**
 * Shared web components for the kiosk (A3) and admin console (A4).
 * Visual spec: docs/DESIGN.md + designs/v2/*.png. Classes live in ./styles.css.
 */
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { BackspaceIcon, CheckIcon, XIcon } from './icons.tsx';

export type Status = 'ok' | 'warning' | 'fault' | 'info' | 'closed';

const STATUS_ICON: Record<Status, string> = { ok: '✓', warning: '!', fault: '✕', info: 'i', closed: '–' };

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/** Barrier-gate logo mark. Gold is used ONLY here (DESIGN.md §2). */
export function Logo({ size = 40, raised = false }: { size?: number; raised?: boolean }) {
  return (
    <span className={cx('logo', raised && 'logo--raised')} style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth={2.4} strokeLinecap="round">
        <path d="M4 20V5" />
        <path d="M4 7h17" />
        <path d="M9 7v2.5M13 7v2.5M17 7v2.5" />
      </svg>
    </span>
  );
}

/** Status = colour + icon + word, never colour alone (HE-10). */
export function StatusPill({
  status,
  children,
  icon = true,
  className
}: {
  status: Status | 'brand';
  children: ReactNode;
  icon?: boolean;
  className?: string;
}) {
  return (
    <span className={cx('pill', `pill--${status}`, className)}>
      {icon && status !== 'brand' && <span aria-hidden="true">{status === 'fault' ? <XIcon size={14} strokeWidth={2.4} /> : STATUS_ICON[status]}</span>}
      {children}
    </span>
  );
}

/** Inline status text without a pill: "✓ OK", "! 6 vehicles". */
export function StatusText({ status, children, className }: { status: Status; children: ReactNode; className?: string }) {
  const cls = status === 'closed' ? 'muted' : `text-${status}`;
  return (
    <span className={cx(cls, className)} style={{ fontWeight: 600 }}>
      <span aria-hidden="true">{status === 'fault' ? <XIcon size={16} strokeWidth={2.4} style={{ verticalAlign: '-2px' }} /> : STATUS_ICON[status]}</span>{' '}
      {children}
    </span>
  );
}

export function Dot({ status }: { status: Status | 'brand' }) {
  return <span className={cx('dot', `dot--${status}`)} aria-hidden="true" />;
}

/** Ghana number plate. */
export function Plate({ number, size = 22, prefix = false }: { number: string; size?: number; prefix?: boolean }) {
  return (
    <span className="plate" style={{ fontSize: size }} aria-label={`Plate ${number}`}>
      {prefix && <small aria-hidden="true">GH</small>}
      {number}
    </span>
  );
}

/** Numeric keypad. `bottomLeft` is "C", "." or empty depending on screen. */
export function Keypad({
  onKey,
  onBackspace,
  bottomLeft,
  label = 'Keypad'
}: {
  onKey: (k: string) => void;
  onBackspace: () => void;
  bottomLeft?: { label: string; aria: string; onPress: () => void };
  label?: string;
}) {
  return (
    <div className="keypad" role="group" aria-label={label}>
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) => (
        <button key={k} type="button" onClick={() => onKey(k)}>
          {k}
        </button>
      ))}
      {bottomLeft ? (
        <button type="button" onClick={bottomLeft.onPress} aria-label={bottomLeft.aria}>
          {bottomLeft.label}
        </button>
      ) : (
        <span />
      )}
      <button type="button" onClick={() => onKey('0')}>
        0
      </button>
      <button type="button" onClick={onBackspace} aria-label="Delete last digit">
        <BackspaceIcon size={28} />
      </button>
    </div>
  );
}

/** Tiny bar sparkline for KPI cards. Decorative: the KPI value carries the meaning. */
export function Sparkline({ values, tone = 'brand' }: { values: number[]; tone?: 'brand' | 'warning' | 'muted' }) {
  const max = Math.max(...values, 1);
  const fill = tone === 'brand' ? 'var(--b-300)' : tone === 'warning' ? 'var(--warn-border)' : 'var(--n-200)';
  const w = 6;
  const gap = 4;
  const h = 40;
  return (
    <svg width={values.length * (w + gap)} height={h} aria-hidden="true">
      {values.map((v, i) => {
        const bh = Math.max(6, (v / max) * h);
        return <rect key={i} x={i * (w + gap)} y={h - bh} width={w} height={bh} rx={3} fill={fill} />;
      })}
    </svg>
  );
}

export function KpiCard({
  label,
  value,
  delta,
  deltaTone = 'ok',
  spark,
  sparkTone
}: {
  label: string;
  value: ReactNode;
  delta?: ReactNode;
  deltaTone?: 'ok' | 'warning' | 'fault' | 'muted';
  spark?: number[];
  sparkTone?: 'brand' | 'warning' | 'muted';
}) {
  return (
    <section className="card kpi" aria-label={label}>
      <span className="kpi__label">{label}</span>
      <div className="kpi__row">
        <span className="kpi__value num">{value}</span>
        {spark && <Sparkline values={spark} tone={sparkTone} />}
      </div>
      {delta && <span className={cx('kpi__delta', deltaTone === 'muted' ? 'muted' : `text-${deltaTone}`)}>{delta}</span>}
    </section>
  );
}

/**
 * Modal dialog with Escape to close, focus moved inside, and focus restored on close.
 * Use role="alertdialog" for interruptions (exceptions, faults).
 */
export function Dialog({
  title,
  description,
  tone,
  icon,
  onClose,
  children,
  role = 'dialog'
}: {
  title: string;
  description?: ReactNode;
  tone?: 'warning' | 'fault';
  icon?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  role?: 'dialog' | 'alertdialog';
}) {
  const titleId = useId();
  const descId = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>('button, [href], input, select, textarea');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, [onClose]);
  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className="dialog" role={role} aria-modal="true" aria-labelledby={titleId} aria-describedby={description ? descId : undefined}>
        <div className={cx('dialog__head', tone && `dialog__head--${tone}`)}>
          {icon}
          <div style={{ display: 'grid', gap: 4 }}>
            <h2 id={titleId} className="display" style={{ fontSize: 26, color: tone ? `var(--${tone === 'warning' ? 'warn' : 'fault'}-text)` : undefined }}>
              {title}
            </h2>
            {description && (
              <p id={descId} style={{ color: tone ? `var(--${tone === 'warning' ? 'warn' : 'fault'}-text)` : 'var(--n-500)' }}>
                {description}
              </p>
            )}
          </div>
        </div>
        <div className="dialog__body">{children}</div>
      </div>
    </div>
  );
}

/**
 * ANPR evidence snapshot. In production `src` is the signed URL for the lane event's `imageRef`.
 * Until then it shows a free stock photo (designs/IMAGE-CREDITS.md) with the detection box drawn on top.
 */
export function AnprSnapshot({
  plate,
  caption,
  height = 280,
  highlight = 'ok',
  src = '/images/car-rear.jpg'
}: {
  plate?: string;
  caption?: string;
  height?: number;
  highlight?: 'ok' | 'warning';
  src?: string;
}) {
  const ring = highlight === 'ok' ? 'var(--ok-solid)' : 'var(--gold)';
  return (
    <figure style={{ margin: 0, position: 'relative', height, borderRadius: 14, overflow: 'hidden', background: 'var(--ink)' }}>
      <img
        src={src}
        alt={plate ? `Lane camera snapshot of the vehicle with plate ${plate}` : 'Lane camera snapshot; the plate could not be read'}
        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 100%', filter: 'grayscale(0.35) contrast(1.05) brightness(0.85)' }}
      />
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '50%',
          bottom: '14%',
          transform: 'translateX(-50%)',
          padding: 4,
          border: `3px solid ${ring}`,
          borderRadius: 8,
          boxShadow: `0 0 0 4px rgba(11,18,32,.35), 0 0 18px ${ring}`
        }}
      >
        <span
          style={{
            display: 'block',
            minWidth: 96,
            padding: '3px 10px',
            background: '#fff',
            color: 'var(--ink)',
            borderRadius: 4,
            fontWeight: 700,
            fontSize: 14,
            textAlign: 'center',
            letterSpacing: '0.04em'
          }}
        >
          {plate ?? '— — —'}
        </span>
      </span>
      {caption && (
        <figcaption
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            background: 'rgba(11,18,32,.85)',
            color: '#fff',
            fontSize: 13,
            fontWeight: 600,
            padding: '4px 10px',
            borderRadius: 8
          }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** Full-bleed photo with an ink gradient so white text on top keeps ≥ 4.5:1 contrast. */
export function PhotoBackdrop({ src, alt = '', position = 'center', children }: { src: string; alt?: string; position?: string; children?: ReactNode }) {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <img src={src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: position }} />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(11,18,32,.55) 0%, rgba(11,18,32,.35) 40%, rgba(11,18,32,.92) 100%)'
        }}
      />
      {children}
    </div>
  );
}

/** Check mark / dash cell used in permission matrices. */
export function Tick({ on, label }: { on: boolean | string; label: string }) {
  if (typeof on === 'string') return <span className="muted">{on}</span>;
  return on ? (
    <span className="text-ok" aria-label={`${label}: allowed`}>
      <CheckIcon size={22} strokeWidth={2.2} />
    </span>
  ) : (
    <span className="muted" aria-label={`${label}: not allowed`}>
      —
    </span>
  );
}
