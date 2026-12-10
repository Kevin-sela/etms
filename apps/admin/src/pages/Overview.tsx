/**
 * Overview (sidebar item). No V2 PNG — composed from WF-07 / WF-08 parts: KPIs, lanes needing
 * attention, oldest open exceptions, shortcuts. Replace when a design exists.
 * TODO(api): GET /reports/live · GET /plazas/:id/lanes · GET /exceptions?status=OPEN&limit=3.
 */
import { Link } from 'react-router-dom';
import { formatMoney } from '@etms/shared';
import { ChevronRightIcon, KpiCard, LiveFeed, PhotoBackdrop, StatusPill } from '@etms/web-ui';
import { plazaCameras } from '../mocks.ts';
import { PageHeader } from '../layout/Shell.tsx';
import { exceptions, lanes, liveKpis, me } from '../mocks.ts';

export function Overview() {
  const attention = lanes.filter((l) => l.status === 'fault' || l.status === 'warning');
  const open = exceptions.filter((e) => e.status === 'OPEN').slice(0, 3);
  return (
    <>
      <PageHeader crumb={<span>Operations / Accra–Tema Plaza</span>} title={`Good morning, ${me.name.split(' ')[0]}`} />
      <div className="grid-kpi">
        <KpiCard label="Traffic now" value={liveKpis.traffic.value} delta={liveKpis.traffic.delta} spark={liveKpis.traffic.spark} />
        <KpiCard
          label="Revenue today"
          value={formatMoney(liveKpis.revenue.valuePesewas).replace('.00', '')}
          delta={liveKpis.revenue.delta}
          spark={liveKpis.revenue.spark}
        />
        <KpiCard
          label="Open exceptions"
          value={liveKpis.exceptions.value}
          delta={liveKpis.exceptions.delta}
          deltaTone="warning"
          spark={liveKpis.exceptions.spark}
          sparkTone="warning"
        />
        <KpiCard label="p95 tag → gate" value={liveKpis.p95.value} delta={liveKpis.p95.delta} deltaTone="muted" spark={liveKpis.p95.spark} sparkTone="muted" />
      </div>
      <section className="a-overview-hero" aria-label="Accra–Tema Plaza">
        <PhotoBackdrop src="/images/aerial-toll-gate.jpg" alt="Aerial view of a multi-lane motorway approaching a toll plaza" position="50% 60%" />
        <div className="a-overview-hero__content">
          <div>
            <span className="a-overview-hero__eyebrow">Accra–Tema Plaza · Northbound</span>
            <h2>Operations at a glance</h2>
            <p>Review lane health, traffic, and exceptions across the plaza.</p>
          </div>
          <Link to="/lanes" className="btn btn--primary btn--lg">
            View live lanes
          </Link>
        </div>
      </section>
      <div className="split split--wide">
        <section className="card card--pad" aria-labelledby="att-title">
          <h2 id="att-title" className="card-title" style={{ marginBottom: 12 }}>
            Lanes needing attention
          </h2>
          {attention.length === 0 ? (
            <p className="empty">✓ All lanes are OK.</p>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {attention.map((l) => (
                <li key={l.id} style={{ borderTop: '1px solid var(--n-100)' }}>
                  <Link
                    to={`/lanes/${l.id}`}
                    style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 0', color: 'inherit', textDecoration: 'none' }}
                  >
                    <StatusPill status={l.status}>{l.word}</StatusPill>
                    <strong style={{ color: 'var(--n-900)' }}>Lane {l.n}</strong>
                    <span className="muted" style={{ flex: 1 }}>
                      {l.status === 'fault' ? l.gate : 'ANPR camera offline – RFID still working'}
                    </span>
                    <ChevronRightIcon size={20} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card card--pad" aria-labelledby="exc-title">
          <h2 id="exc-title" className="card-title" style={{ marginBottom: 12 }}>
            Oldest open exceptions
          </h2>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {open.map((e) => (
              <li key={e.id} style={{ display: 'flex', gap: 12, padding: '14px 0', borderTop: '1px solid var(--n-100)', alignItems: 'center' }}>
                <Link to={`/exceptions?status=OPEN&case=${e.id}`} className="btn btn--link">
                  {e.id}
                </Link>
                <span style={{ flex: 1 }}>{e.reason}</span>
                <span className="muted">{e.age}</span>
              </li>
            ))}
          </ul>
          <Link to="/exceptions" className="btn btn--block" style={{ marginTop: 12 }}>
            Open exceptions queue
          </Link>
        </section>
      </div>
      <section className="card card--pad" aria-labelledby="cam-title" style={{ display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          <h2 id="cam-title" className="card-title">
            Plaza cameras
          </h2>
          <span className="muted">Click a camera to enlarge</span>
        </div>
        <LiveFeed cameras={plazaCameras} variant="wall" label="Plaza cameras" />
      </section>
    </>
  );
}
