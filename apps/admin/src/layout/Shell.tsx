import { useEffect, useState, type ReactNode } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Dialog, SearchIcon } from '@etms/web-ui';
import { Sidebar } from './Sidebar.tsx';
import { exceptions, lanes } from '../mocks.ts';

/** Sidebar + page. ⌘K / Ctrl+K opens the search palette. */
export function Shell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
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
    <div className={`a-shell${sidebarCollapsed ? ' a-shell--collapsed' : ''}`}>
      <Sidebar onSearch={() => setSearchOpen(true)} collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((value) => !value)} />
      <main className="a-main" id="main">
        <Outlet />
      </main>
      {searchOpen && <SearchPalette onClose={() => setSearchOpen(false)} />}
    </div>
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
