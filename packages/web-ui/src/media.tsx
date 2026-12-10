/**
 * Image components for the kiosk and admin console: lightbox, click-to-enlarge images and
 * live camera tiles. Photos are placeholders until the API serves real lane snapshots
 * (signed URLs for `imageRef`); credits in designs/IMAGE-CREDITS.md.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cx } from './components.tsx';
import { XIcon } from './icons.tsx';

export interface Shot {
  src: string;
  alt: string;
  caption?: string;
  /** CSS object-position, e.g. '50% 100%' to keep the bottom of the photo in view. */
  position?: string;
}

/** Where the subject sits in each placeholder photo, so 16:9 and square crops land on the vehicle. */
const FOCUS: Record<string, string> = {
  'car-rear': '50% 92%',
  'suv-black-street': '55% 68%',
  'white-car-back': '62% 58%',
  'van-road': '48% 63%',
  'bus-roadside': '18% 58%',
  'pickup-white': '55% 55%',
  'truck-highway': '46% 58%',
  'traffic-camera': '52% 42%',
  'aerial-toll-gate': '55% 52%',
  'toll-plaza-dusk': '45% 50%',
  'toll-booth-lanes': '50% 55%'
};

/** CSS object-position for a photo: explicit value, else the table above, else centre. */
export function focusFor(src: string, position?: string): string {
  if (position) return position;
  const name =
    src
      .split('/')
      .pop()
      ?.replace(/\.[a-z]+$/i, '') ?? '';
  return FOCUS[name] ?? 'center';
}

/** Adds .is-loaded so the photo fades in over its shimmer (also handles images already in cache). */
function markLoaded(e: { currentTarget: HTMLImageElement }) {
  e.currentTarget.classList.add('is-loaded');
}
function markIfCached(img: HTMLImageElement | null) {
  if (img?.complete && img.naturalWidth > 0) img.classList.add('is-loaded');
}

/** Full-screen image viewer. Escape or the close button closes it; clicking the image toggles 2× zoom. */
export function Lightbox({ shot, onClose }: { shot: Shot; onClose: () => void }) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [zoom, setZoom] = useState(false);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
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
    <div className="lightbox" role="dialog" aria-modal="true" aria-labelledby={titleId} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="lightbox__bar">
        <span id={titleId}>{shot.caption ?? shot.alt}</span>
        <span className="lightbox__hint">{zoom ? 'Click the image to zoom out' : 'Click the image to zoom in'} · Esc to close</span>
        <button ref={closeRef} type="button" className="lightbox__close" onClick={onClose} aria-label="Close image">
          <XIcon size={22} />
        </button>
      </div>
      <div className={cx('lightbox__stage', zoom && 'is-zoomed')}>
        <button type="button" className="lightbox__img" onClick={() => setZoom((z) => !z)} aria-label={zoom ? 'Zoom out' : 'Zoom in'}>
          <img src={shot.src} alt={shot.alt} />
        </button>
      </div>
    </div>
  );
}

/** An image that opens in the lightbox when clicked. `overlay` is drawn on top (e.g. a plate detection box). */
export function ZoomableImage({
  shot,
  height,
  className,
  overlay,
  children
}: {
  shot: Shot;
  height: number | string;
  className?: string;
  overlay?: ReactNode;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={cx('zoomable', className)} style={{ height }} onClick={() => setOpen(true)} aria-label={`Enlarge: ${shot.alt}`}>
        <img
          src={shot.src}
          alt=""
          loading="lazy"
          decoding="async"
          style={{ objectPosition: focusFor(shot.src, shot.position) }}
          onLoad={markLoaded}
          ref={markIfCached}
        />
        {overlay}
        <span className="zoomable__hint" aria-hidden="true">
          Click to enlarge
        </span>
        {children}
      </button>
      {open && <Lightbox shot={shot} onClose={() => setOpen(false)} />}
    </>
  );
}

function useClock(seconds = true) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: seconds ? '2-digit' : undefined, timeZone: 'Africa/Accra' });
}

export type Camera = Shot & { name: string };

/** One 16:9 camera tile: photo, LIVE badge, camera name and a running clock. Click to enlarge. */
function CameraTile({ cam, clock, size = 'md' }: { cam: Camera; clock: string; size?: 'sm' | 'md' }) {
  return (
    <ZoomableImage shot={cam} height="auto" className={cx('cam', size === 'sm' && 'cam--sm')}>
      <span className="cam__badge">
        <span className="livefeed__dot" aria-hidden="true" /> LIVE
      </span>
      <span className="cam__meta" aria-hidden="true">
        <span>{cam.name}</span>
        <span className="num">{clock}</span>
      </span>
    </ZoomableImage>
  );
}

/**
 * Camera views in the CCTV-dashboard pattern: fixed 16:9 tiles, never stretched banners.
 * - `stage`: one main feed with the other cameras stacked beside it (click one to swap it in)
 * - `wall`: every camera as an equal tile in a grid
 * - `single`: one compact tile (side panels)
 * Pulsing LIVE badge + running clock show the feed is current (HE-01). TODO(api): stream / snapshot URL per camera.
 */
export function LiveFeed({ cameras, variant = 'stage', label = 'Lane cameras' }: { cameras: Camera[]; variant?: 'stage' | 'wall' | 'single'; label?: string }) {
  const [index, setIndex] = useState(0);
  const clock = useClock();
  const main = cameras[index] ?? cameras[0];
  if (!main) return null;

  if (variant === 'wall') {
    return (
      <figure className="camwall" aria-label={label}>
        {cameras.map((c) => (
          <CameraTile key={c.name} cam={c} clock={clock} />
        ))}
      </figure>
    );
  }
  if (variant === 'single' || cameras.length === 1) {
    return (
      <figure className="camsingle" aria-label={label}>
        <CameraTile cam={main} clock={clock} size="sm" />
      </figure>
    );
  }
  return (
    <figure className="camstage" aria-label={label}>
      <CameraTile cam={main} clock={clock} />
      <div className="camstage__list" role="tablist" aria-label="Choose camera">
        {cameras.map((c, i) => (
          <button key={c.name} type="button" role="tab" aria-selected={i === index} className="camstage__thumb" onClick={() => setIndex(i)}>
            <span className="camstage__img">
              <img
                src={c.src}
                alt=""
                loading="lazy"
                decoding="async"
                style={{ objectPosition: focusFor(c.src, c.position) }}
                onLoad={markLoaded}
                ref={markIfCached}
              />
              {i === index && <span className="camstage__now">On screen</span>}
            </span>
            <span className="camstage__name">{c.name}</span>
          </button>
        ))}
      </div>
    </figure>
  );
}

/**
 * ANPR evidence snapshot: click to enlarge. In production `src` is the signed URL for the lane
 * event's `imageRef`; until then a stock photo with the plate detection box drawn on top.
 */
export function AnprSnapshot({
  plate,
  caption,
  height = 280,
  highlight = 'ok',
  src = '/images/car-rear.jpg',
  position
}: {
  plate?: string;
  caption?: string;
  height?: number;
  highlight?: 'ok' | 'warning';
  src?: string;
  position?: string;
}) {
  const ring = highlight === 'ok' ? 'var(--ok-solid)' : 'var(--gold)';
  const alt = plate ? `Lane camera snapshot of the vehicle with plate ${plate}` : 'Lane camera snapshot; the plate could not be read';
  return (
    <ZoomableImage
      shot={{ src, alt, caption: caption ? `${caption}${plate ? ` · ${plate}` : ''}` : alt, position: focusFor(src, position) }}
      height={height}
      className="anpr"
      overlay={
        <span className="anpr__box" aria-hidden="true" style={{ borderColor: ring, boxShadow: `0 0 0 4px rgba(11,18,32,.35), 0 0 18px ${ring}` }}>
          <span>{plate ?? '— — —'}</span>
        </span>
      }
    >
      {caption && <span className="anpr__caption">{caption}</span>}
    </ZoomableImage>
  );
}
