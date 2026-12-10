/**
 * Admin navigation. Design: designs/v2/Component · Admin navigation.png
 * v2.1: lucide icons per item + crisp progress-bar underline on hover (admin.css .a-nav).
 */
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  type IconComponent,
  AuditIcon,
  Dot,
  ExceptionsIcon,
  LaneMonitorIcon,
  Logo,
  OverviewIcon,
  ReportsIcon,
  SearchIcon,
  SignOutIcon,
  TariffsIcon
} from '@etms/web-ui';
import { me, navCounts, plaza } from '../mocks.ts';

interface NavItem {
  to: string;
  label: string;
  icon: IconComponent;
  count?: number;
  end?: boolean;
}

const SECTIONS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: 'Operations',
    items: [
      { to: '/', label: 'Overview', icon: OverviewIcon, end: true },
      { to: '/lanes', label: 'Lane monitor', icon: LaneMonitorIcon, count: navCounts.lanes },
      { to: '/exceptions', label: 'Exceptions', icon: ExceptionsIcon, count: navCounts.exceptions }
    ]
  },
  {
    title: 'Administration',
    items: [
      { to: '/reports', label: 'Reports', icon: ReportsIcon },
      { to: '/accounts', label: 'Tariffs & accounts', icon: TariffsIcon },
      { to: '/audit', label: 'Audit log', icon: AuditIcon }
    ]
  }
];

export function Sidebar({ id, onSearch, collapsed, onToggle }: { id?: string; onSearch: () => void; collapsed: boolean; onToggle: () => void }) {
  return (
    <aside id={id} className={`a-side${collapsed ? ' a-side--collapsed' : ''}`} aria-label="Admin navigation">
      <div className="a-brand">
        <Logo size={52} />
        <div className="a-brand__text">
          <strong>E-TMS</strong>
          <span className="muted">Admin console</span>
        </div>
        <button
          type="button"
          className="a-side__toggle"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
          title={collapsed ? 'Expand navigation' : 'Collapse navigation'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
      <button type="button" className="a-search" onClick={onSearch} aria-label="Search">
        <SearchIcon size={20} />
        <span className="a-search__text">Search plate, case…</span>
        <kbd>⌘K</kbd>
      </button>
      {SECTIONS.map((s) => (
        <nav key={s.title} className="a-nav" aria-label={s.title}>
          <h2>{s.title.toUpperCase()}</h2>
          {s.items.map(({ to, label, icon: Icon, count, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon size={22} strokeWidth={1.75} />
              <span>{label}</span>
              {count ? (
                <span className="badge" aria-label={`${count} need attention`}>
                  {count}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>
      ))}
      <div className="a-plaza">
        <span className="muted">Plaza</span>
        <strong style={{ color: 'var(--n-900)', fontSize: 17 }}>{plaza.name}</strong>
        <span className="text-ok" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15 }}>
          <Dot status="ok" /> Live · {plaza.lanesOpen} of {plaza.lanes} lanes open
        </span>
      </div>
      <div className="a-user">
        <span className="avatar">{me.initials}</span>
        <div className="a-user__text" style={{ flex: 1, minWidth: 0 }}>
          <strong style={{ color: 'var(--n-900)', display: 'block' }}>{me.name}</strong>
          <span className="muted">{me.role}</span>
        </div>
        <NavLink to="/sign-in" className="btn btn--ghost" aria-label="Sign out" style={{ minHeight: 44, padding: '0 10px' }}>
          <SignOutIcon size={20} />
        </NavLink>
      </div>
    </aside>
  );
}
