import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import {
  Dialog,
  ErrorBoundary,
  LoadingRegion,
  Logo,
  OfflineBanner,
  SearchIcon,
  Skeleton,
  SkeletonCard,
  SkeletonKpi,
  SkeletonTable,
  useMockLatency
} from '@etms/web-ui';
import { Sidebar } from './Sidebar.tsx';
import { exceptions, lanes } from '../mocks.ts';

/** Sidebar + page. ⌘K / Ctrl+K opens the search palette. */
export function Shell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const mobileMenuButton = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  useEffect(() => {
    if (!mobileNavOpen) return;
    document.querySelector<HTMLAnchorElement>('#admin-navigation a')?.focus();
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileNavOpen(false);
        mobileMenuButton.current?.focus();
      }
    };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [mobileNavOpen]);
  useEffect(() => {
    if (!mobileNavOpen) return;
    setMobileNavOpen(false);
    mobileMenuButton.current?.focus();
  }, [location.pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className={`a-shell${sidebarCollapsed ? ' a-shell--collapsed' : ''}${mobileNavOpen ? ' a-shell--menu-open' : ''}`}>
      <header className="a-mobilebar">
        <button
          type="button"
          ref={mobileMenuButton}
          className="a-mobilebar__menu"
          aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileNavOpen}
          aria-controls="admin-navigation"
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          <Menu size={22} />
        </button>
        <Logo size={36} />
        <strong>E-TMS</strong>
        <span>Admin</span>
      </header>
      {mobileNavOpen && <button className="a-nav-backdrop" type="button" aria-label="Close navigation menu" onClick={() => setMobileNavOpen(false)} />}
      <Sidebar id="admin-navigation" onSearch={() => setSearchOpen(true)} collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((value) => !value)} />
      <main className="a-main" id="main">
        <OfflineBanner lastUpdated="10:44" />
        <ErrorBoundary resetKey={location.pathname}>
          <RouteContent />
        </ErrorBoundary>
      </main>
      {searchOpen && <SearchPalette onClose={() => setSearchOpen(false)} />}
    </div>
  );
}

type SkeletonKind = 'dashboard' | 'table' | 'split';
function skeletonFor(path: string): SkeletonKind {
  if (path === '/' || path.startsWith('/lanes') || path.startsWith('/reports')) return 'dashboard';
  if (path.startsWith('/exceptions') || path === '/accounts') return 'split';
  return 'table';
}

/**
 * Page content with a layout-shaped skeleton on each navigation (mock latency ≈ 600 ms; TODO(api):
 * drive this from the page's query loading state). Also scrolls to the top on route change.
 */
function RouteContent() {
  const { pathname } = useLocation();
  const loading = useMockLatency(600, pathname);
  useEffect(() => {
    document.getElementById('main')?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [pathname]);
  if (!loading)
    return (
      <div className="fade-in" style={{ display: 'contents' }}>
        <Outlet />
      </div>
    );
  const kind = skeletonFor(pathname);
  return (
    <LoadingRegion label="Loading page">
      <div style={{ display: 'grid', gap: 10 }}>
        <Skeleton w={220} h={14} />
        <Skeleton w={340} h={36} r={10} />
      </div>
      {kind !== 'table' && (
        <div className="grid-kpi">
          {[0, 1, 2, 3].map((i) => (
            <SkeletonKpi key={i} />
          ))}
        </div>
      )}
      {kind === 'dashboard' && (
        <div className="split split--wide">
          <SkeletonCard lines={6} height={320} />
          <SkeletonCard lines={5} media height={320} />
        </div>
      )}
      {kind === 'split' && (
        <div className="split">
          <SkeletonTable rows={6} cols={5} />
          <SkeletonCard lines={6} media />
        </div>
      )}
      {kind === 'table' && <SkeletonTable rows={8} cols={5} />}
    </LoadingRegion>
  );
}

/** Quick search by plate, case number or lane. TODO(api): GET /search?q= (not in BACKEND.md yet — propose). */
function SearchPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const needle = q.trim().toLowerCase();
  const results = needle
    ? [
        ...exceptions
          .filter((e) => e.id.toLowerCase().includes(needle) || (e.plate ?? '').toLowerCase().includes(needle))
          .map((e) => ({ label: `${e.id} · ${e.plate ?? 'no plate'} · ${e.reason}`, to: `/exceptions?case=${e.id}` })),
        ...lanes
          .filter((l) => `lane ${l.n}`.includes(needle) || l.id.toLowerCase() === needle)
          .map((l) => ({ label: `Lane ${l.n} · ${l.type} · ${l.word}`, to: `/lanes/${l.id}` }))
      ].slice(0, 8)
    : [];
  return (
    <Dialog title="Search" description="Plate, case number or lane" onClose={onClose}>
      <label className="a-search" style={{ background: 'var(--n-0)' }}>
        <SearchIcon size={20} />
        <span className="sr-only">Search</span>
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="e.g. GW 1182 or EX-2026-00931"
          style={{ border: 0, outline: 0, flex: 1, background: 'transparent', fontSize: 17 }}
        />
      </label>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 4 }} aria-live="polite">
        {needle && results.length === 0 && <li className="muted">No matches for “{q}”.</li>}
        {results.map((r) => (
          <li key={r.to}>
            <button
              type="button"
              className="btn btn--ghost btn--block"
              style={{ justifyContent: 'flex-start', color: 'var(--n-900)' }}
              onClick={() => {
                navigate(r.to);
                onClose();
              }}
            >
              {r.label}
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}

/** Page header: breadcrumb, H1, right-side actions. */
export function PageHeader({ crumb, title, actions, after }: { crumb?: ReactNode; title: ReactNode; actions?: ReactNode; after?: ReactNode }) {
  return (
    <header className="a-pagehead">
      <div>
        {crumb && (
          <nav className="a-crumb" aria-label="Breadcrumb">
            {crumb}
          </nav>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <h1>{title}</h1>
          {after}
        </div>
      </div>
      {actions && <div className="a-actions">{actions}</div>}
    </header>
  );
}

export { Link };
