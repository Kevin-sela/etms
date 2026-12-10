import { NavLink } from 'react-router-dom';

/** Tabs shared by WF-09 Tariffs, Driver accounts and A-10 Staff accounts. Each tab is a route. */
export function AccountsTabs() {
  return (
    <nav className="tabs" aria-label="Tariffs and accounts">
      <NavLink to="/accounts" end>
        Tariffs
      </NavLink>
      <NavLink to="/accounts/drivers">Driver accounts</NavLink>
      <NavLink to="/accounts/staff">Staff accounts</NavLink>
    </nav>
  );
}
