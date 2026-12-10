/**
 * WF-07 Lane monitor (plaza view + selected lane). UC-16 · FR-ETMS-16 · NFR-01/02.
 * Design: designs/v2/WF-07 Lane monitor · v2.png
 * TODO(api): GET /plazas/:id/lanes (poll 2 s or SSE), POST /alerts/:id/ack, GET /reports/live.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatMoney } from '@etms/shared';
import { Dot, KpiCard, LiveFeed, StatusPill, cx, useToast } from '@etms/web-ui';
import { PageHeader } from '../layout/Shell.tsx';
import { alerts as initialAlerts, laneCameras, lanes as seedLanes, liveKpis } from '../mocks.ts';
import { useAgo, usePlazaSim } from '../live/usePlazaSim.ts';

export function LaneMonitor() {
  const [selectedId, setSelectedId] = useState('L4');
  const [alerts, setAlerts] = useState(initialAlerts);
  const toast = useToast();
  const alertSequence = useRef(0);
  useEffect(() => {
    const timer = window.setInterval(() => {
      const monitored = seedLanes.filter((lane) => lane.status === 'fault' || lane.status === 'warning');
      if (!monitored.length) return;
      const lane = monitored[alertSequence.current % monitored.length]!;
      const sequence = ++alertSequence.current;
      setAlerts((current) =>
        [
          {
            id: `AL-MOCK-${sequence}`,
            status: lane.status,
            word: lane.status === 'fault' ? 'Fault' : 'Warning',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            lane: `Lane ${lane.n}`,
            text: lane.status === 'fault' ? lane.gate : `${lane.sensors} · RFID is still available.`
          },
          ...current
        ].slice(0, 8)
      );
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);
  const { lanes, kpis, updatedAt } = usePlazaSim();
  const ago = useAgo(updatedAt);
  const selected = lanes.find((l) => l.id === selectedId) ?? lanes[0]!;
  const counts = {
    ok: lanes.filter((l) => l.status === 'ok').length,
    warning: lanes.filter((l) => l.status === 'warning').length,
    fault: lanes.filter((l) => l.status === 'fault').length
  };

  return (
    <>
      <PageHeader
        crumb={<span>Operations / Accra–Tema Plaza</span>}
        title="Lane monitor"
        actions={
          <>
            <span className="live" role="status">
              <span className="live-dot" aria-hidden="true" /> Live · updated {ago}
            </span>
            <button type="button" className="btn">
              Export shift log
            </button>
          </>
        }
      />

      <div className="grid-kpi">
        <KpiCard label="Traffic now" value={`${kpis.trafficPerHour.toLocaleString('en-GB')} /h`} delta={liveKpis.traffic.delta} spark={kpis.sparks.traffic} />
        <KpiCard
          label="Revenue today"
          value={formatMoney(kpis.revenuePesewas - (kpis.revenuePesewas % 100)).replace('.00', '')}
          delta={liveKpis.revenue.delta}
          spark={kpis.sparks.revenue}
        />
        <KpiCard
          label="Open exceptions"
          value={String(kpis.exceptions)}
          delta={liveKpis.exceptions.delta}
          deltaTone="warning"
          spark={kpis.sparks.exceptions}
          sparkTone="warning"
        />
        <KpiCard
          label="p95 tag → gate"
          value={`${kpis.p95} ms`}
          delta={liveKpis.p95.delta}
          deltaTone={kpis.p95 > 350 ? 'warning' : 'muted'}
          spark={kpis.sparks.p95}
          sparkTone="muted"
        />
      </div>

      <div className="split">
        <section className="card card--pad" aria-labelledby="plaza-title">
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
            <h2 id="plaza-title" className="card-title" style={{ fontSize: 22 }}>
              Plaza view
            </h2>
            <span className="muted">Northbound → · select a lane</span>
            <span style={{ marginLeft: 'auto', display: 'flex', gap: 18 }} className="muted">
              <span>
                <Dot status="ok" /> OK {counts.ok}
              </span>
              <span>
                <Dot status="warning" /> Warning {counts.warning}
              </span>
              <span>
                <Dot status="fault" /> Fault {counts.fault}
              </span>
            </span>
          </div>
          <div className="lanes" role="group" aria-label="Lanes">
            {lanes.map((l) => (
              <button
                key={l.id}
                type="button"
                className={cx('lane', l.status === 'warning' && 'lane--warning', l.status === 'closed' && 'lane--closed')}
                aria-pressed={l.id === selectedId}
                aria-label={`Lane ${l.n}, ${l.type}, ${l.word}, queue ${l.queue}`}
                onClick={() => setSelectedId(l.id)}
              >
                <strong style={{ fontSize: 18 }}>L{l.n}</strong>
                <span className="muted">{l.type}</span>
                <span
                  style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 8, alignItems: 'center' }}
                  aria-hidden="true"
                >
                  {l.cars.length > 4 && <span className="lane__more">+{l.cars.length - 4}</span>}
                  {l.cars
                    .slice(0, 4)
                    .reverse()
                    .map((car) => (
                      <span key={car.id} className={`car car--c${car.cls}`} />
                    ))}
                </span>
                <span
                  key={`bar-${l.passes}`}
                  className={cx('bar', l.passes > 0 && 'bar--pass')}
                  style={{ background: `var(--${l.status === 'warning' ? 'warn' : l.status}-solid)` }}
                  aria-hidden="true"
                />
                <span className="lane__count num" aria-hidden="true">
                  {l.status === 'closed' ? '—' : `${l.queue} in queue`}
                </span>
                <StatusPill status={l.status} className="pill--plain">
                  {l.word}
                </StatusPill>
              </button>
            ))}
          </div>
        </section>

        <section className="card card--pad" aria-labelledby="sel-title" style={{ display: 'grid', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <h2 id="sel-title" className="display" style={{ fontSize: 34 }}>
              Lane {selected.n}
            </h2>
            <StatusPill status={selected.status}>{selected.word}</StatusPill>
          </div>
          <p className="muted" style={{ fontSize: 17 }}>
            {selected.type}
            {selected.attendant ? ` · ${selected.attendant}` : ''}
          </p>
          {selected.status === 'closed' ? (
            <p className="callout callout--soft">Camera off – lane closed for maintenance.</p>
          ) : (
            <LiveFeed key={selected.id} cameras={laneCameras(selected.n).slice(0, 1)} variant="single" label={'Lane ' + selected.n + ' camera'} />
          )}
          <dl className="kv" style={{ fontSize: 17 }}>
            <div>
              <dt>Gate</dt>
              <dd>{selected.gate}</dd>
            </div>
            <div>
              <dt>RFID · ANPR</dt>
              <dd>{selected.sensors}</dd>
            </div>
            <div>
              <dt>Throughput</dt>
              <dd>{selected.throughput}</dd>
            </div>
            <div>
              <dt>Queue</dt>
              <dd>{selected.queue}</dd>
            </div>
            <div>
              <dt>p95 tag → gate</dt>
              <dd>{selected.p95}</dd>
            </div>
          </dl>
          <Link to={`/lanes/${selected.id}`} className="btn btn--primary btn--lg btn--block">
            Open lane detail
          </Link>
          <button type="button" className="btn btn--lg btn--block">
            Message attendant
          </button>
        </section>
      </div>

      <section className="card card--pad" aria-labelledby="alerts-title">
        <h2 id="alerts-title" className="card-title" style={{ fontSize: 22, display: 'flex', gap: 12, alignItems: 'center' }}>
          Active alerts{' '}
          <span className="pill" style={{ background: 'var(--n-50)', color: 'var(--n-700)' }}>
            {alerts.length}
          </span>
        </h2>
        {alerts.length === 0 ? (
          <p className="empty">✓ No active alerts. All lanes are reporting normally.</p>
        ) : (
          <ul style={{ listStyle: 'none', margin: '16px 0 0', padding: 0 }}>
            {alerts.map((a) => (
              <li
                key={a.id}
                style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '18px 0', borderTop: '1px solid var(--n-100)', flexWrap: 'wrap' }}
              >
                <StatusPill status={a.status}>{a.word}</StatusPill>
                <strong className="num" style={{ color: 'var(--n-900)' }}>
                  {a.time}
                </strong>
                <strong style={{ color: 'var(--n-900)' }}>{a.lane}</strong>
                <span style={{ flex: 1, minWidth: 240 }}>{a.text}</span>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setAlerts((xs) => xs.filter((x) => x.id !== a.id));
                    toast.show(`${a.lane} alert acknowledged.`, {
                      action: { label: 'Undo', onClick: () => setAlerts((xs) => (xs.some((x) => x.id === a.id) ? xs : [a, ...xs])) }
                    });
                  }}
                >
                  Acknowledge
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
