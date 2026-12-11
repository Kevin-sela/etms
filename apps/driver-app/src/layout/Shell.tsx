/**
 * Driver shell. Desktop (> 900 px): white sidebar like the admin console. Phones: sticky top bar
 * and a bottom tab bar (Home · Crossings · Top up · Receipts · Account), touch targets ≥ 44 px.
 */
import { useEffect, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { formatMoney } from '@etms/shared';
import {
  AccountIcon,
  BellIcon,
  CrossingsIcon,
  ErrorBoundary,
  HomeIcon,
  type IconComponent,
  Logo,
  OfflineBanner,
  PlusIcon,
  ReceiptIcon,
  SignOutIcon,
  WalletIcon,
  useToast
} from '@etms/web-ui';
import { account } from '../mocks.ts';

const NAV: Array<{ to: string; label: string; icon: IconComponent; end?: boolean }> = [
  { to: '/', label: 'Home', icon: HomeIcon, end: true },
  { to: '/crossings', label: 'Crossings', icon: CrossingsIcon },
  { to: '/top-up', label: 'Top up', icon: WalletIcon },
  { to: '/receipts', label: 'Receipts', icon: ReceiptIcon },
  { to: '/account', label: 'Account', icon: AccountIcon }
];

export function Shell() {
  const { pathname } = useLocation();
  const toast = useToast();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  const low = account.balance < account.lowBalanceThreshold;
  return (
    <div className="d-shell">
      <aside className="d-side" aria-label="Driver navigation">
        <Link to="/" className="d-brand">
          <Logo size={48} />
          <span>
            <strong>E-TMS</strong>
            <span className="muted">Driver</span>
          </span>
        </Link>
        <nav className="d-nav" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon size={22} strokeWidth={1.75} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="d-side__balance">
          <span className="muted">Prepaid balance</span>
          <strong className="display num">{formatMoney(account.balance)}</strong>
          {low && <span className="d-side__low">! Low balance</span>}
          <Link to="/top-up" className="btn btn--primary btn--block">
            <PlusIcon size={18} /> Top up
          </Link>
        </div>
        <div className="d-user">
          <span className="avatar">{account.initials}</span>
          <span className="d-user__text">
            <strong>{account.name}</strong>
            <span className="muted">{account.number}</span>
          </span>
          <Link to="/sign-in" className="btn btn--ghost" aria-label="Sign out" style={{ padding: '0 10px' }}>
            <SignOutIcon size={20} />
          </Link>
        </div>
      </aside>

      <header className="d-topbar">
        <Link to="/" className="d-topbar__brand">
          <Logo size={36} />
          <strong>E-TMS</strong>
        </Link>
        <Link to="/top-up" className="d-topbar__balance" aria-label={`Balance ${formatMoney(account.balance)}. Top up`}>
          <WalletIcon size={16} />
          <span className="num">{formatMoney(account.balance)}</span>
        </Link>
        <button type="button" className="d-iconbtn" aria-label="Notifications" onClick={() => toast.show('No new notifications', { tone: 'info' })}>
          <BellIcon size={22} />
        </button>
      </header>

      <main className="d-main" id="main">
        <OfflineBanner />
        <ErrorBoundary resetKey={pathname}>
          <div className="d-page fade-in" key={pathname}>
            <Outlet />
          </div>
        </ErrorBoundary>
      </main>

      <nav className="d-tabs" aria-label="Main">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            <span className="d-tabs__icon">
              <Icon size={22} strokeWidth={1.9} />
            </span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

/** Page header: breadcrumb, H1, right-side actions (same pattern as the admin console). */
export function PageHeader({ crumb, title, actions, sub }: { crumb?: ReactNode; title: ReactNode; actions?: ReactNode; sub?: ReactNode }) {
  return (
    <header className="d-pagehead">
      <div style={{ minWidth: 0 }}>
        {crumb && (
          <nav className="d-crumb" aria-label="Breadcrumb">
            {crumb}
          </nav>
        )}
        <h1>{title}</h1>
        {sub && <p className="muted d-pagehead__sub">{sub}</p>}
      </div>
      {actions && <div className="d-actions">{actions}</div>}
    </header>
  );
}
