import type { ReactNode } from 'react';
import { Dot, Logo } from '@etms/web-ui';

/** Ink header shared by A-08 Shift start and WF-04 Lane kiosk. */
export function KioskHeader({ title, subtitle, children, right }: { title: string; subtitle: string; children?: ReactNode; right?: ReactNode }) {
  return (
    <header className="k-header">
      <Logo raised size={48} />
      <h1 className="display">
        {title} <span>· {subtitle}</span>
      </h1>
      {children && (
        <div role="status" aria-label="Lane status" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {children}
        </div>
      )}
      <div className="k-header__right">{right}</div>
    </header>
  );
}

/** Status chip on the ink header: dot + word (never colour alone). */
export function HeaderChip({ status, children }: { status: 'ok' | 'warning' | 'fault' | 'closed'; children: ReactNode }) {
  const cls = status === 'warning' ? 'k-chip k-chip--warning' : status === 'fault' ? 'k-chip k-chip--fault' : 'k-chip';
  return (
    <span className={cls}>
      <Dot status={status} />
      {children}
    </span>
  );
}
