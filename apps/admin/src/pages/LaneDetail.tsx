/**
 * WF-07a Lane detail. UC-16 · FR-ETMS-16 · NFR-07.
 * Design: designs/v2/WF-07a Lane detail · v2.png
 * TODO(api): GET /lanes/:laneId (devices, timeline, recent transactions); alert resolve → POST /alerts/:id/ack.
 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatMoney } from '@etms/shared';
import { LiveFeed, ChevronRightIcon, Dot, PhoneIcon, ResolvedIcon, StatusPill, StatusText, WrenchIcon, cx } from '@etms/web-ui';
import { PageHeader } from '../layout/Shell.tsx';
import { laneCameras, lanes } from '../mocks.ts';

export function LaneDetail() {
  const { laneId = 'L4' } = useParams();
  const lane = lanes.find((l) => l.id === laneId);
  const [resolvedLaneId, setResolvedLaneId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setTick((current) => current + 1), 5_000);
    return () => window.clearInterval(timer);
  }, [laneId]);

  if (!lane) {
    return (
      <div className="card empty">
        <h1 className="card-title">Lane not found</h1>
        <p>There is no lane “{laneId}” at this plaza.</p>
        <Link to="/lanes" className="btn btn--primary">
          Back to lane monitor
        </Link>
      </div>
    );
  }
  const resolved = resolvedLaneId === lane.id;
  const detail = makeLiveLaneDetail(lane, tick);
  const status = resolved ? 'ok' : lane.status;
  const word = resolved ? 'OK' : lane.word;

  return (
    <>
      <PageHeader
        crumb={
          <>
            <Link to="/lanes">Lane monitor</Link>
            <ChevronRightIcon size={16} />
            <span>Accra–Tema Plaza</span>
            <ChevronRightIcon size={16} />
            <strong style={{ color: 'var(--n-900)' }}>Lane {lane.n}</strong>
          </>
        }
        title={`Lane ${lane.n} · ${lane.type}`}
        after={
          <>
            <StatusPill status={status}>{word}</StatusPill>
            {lane.attendant && (
              <span className="muted" style={{ fontSize: 17 }}>
                Attendant: {lane.attendant}
              </span>
            )}
          </>
        }
        actions={
          <>
            <button type="button" className="btn btn--outline">
              <PhoneIcon size={18} /> Call attendant
            </button>
            <button type="button" className="btn btn--outline">
              <WrenchIcon size={18} /> Dispatch technician
            </button>
            <button type="button" className="btn btn--success" disabled={resolved} onClick={() => setResolvedLaneId(lane.id)}>
              <ResolvedIcon size={18} /> {resolved ? 'Resolved' : 'Mark resolved'}
            </button>
          </>
        }
      />

      <div className="grid-kpi">
        {detail.devices.map((d, i) => {
          const s = resolved && i === 0 ? 'ok' : d.status;
          return (
            <section key={d.name} className={cx('card kpi', s === 'fault' && 'card--fault')} aria-label={d.name}>
              <span className="kpi__label">{d.name}</span>
              <StatusText status={s} className="display">
                <span style={{ fontSize: 24 }}>{resolved && i === 0 ? 'OK – closed normally' : d.word}</span>
              </StatusText>
              <span className="muted">{resolved && i === 0 ? 'Resolved just now' : d.detail}</span>
            </section>
          );
        })}
      </div>

      <div className="split split--wide">
        <div style={{ display: 'grid', gap: 28, minWidth: 0 }}>
          <section className="card card--pad" aria-labelledby="lane-cam-title" style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
              <h2 id="lane-cam-title" className="card-title">
                Lane {lane.n} cameras
              </h2>
              <span className="muted">Pick a camera · click to enlarge</span>
            </div>
            <LiveFeed cameras={laneCameras(lane.n)} variant="stage" label={'Lane ' + lane.n + ' cameras'} />
          </section>
          <section className="card card--pad" aria-labelledby="tl-title">
            <h2 id="tl-title" className="card-title" style={{ marginBottom: 20 }}>
              Event timeline
            </h2>
            <ol className="timeline">
              {detail.timeline.map((e) => (
                <li key={e.time}>
                  <Dot status={e.tone} />
                  <div>
                    <span className="muted num">{e.time}</span>
                    <p style={{ color: 'var(--n-900)', fontSize: 17 }}>{e.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section className="card" aria-labelledby="tx-title" style={{ padding: '24px 24px 8px' }}>
          <h2 id="tx-title" className="card-title" style={{ marginBottom: 12 }}>
            Recent transactions · Lane {lane.n}
          </h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Time</th>
                  <th scope="col">Plate</th>
                  <th scope="col">Class</th>
                  <th scope="col" className="r">
                    Amount
                  </th>
                  <th scope="col">Method</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {detail.transactions.map((t) => (
                  <tr key={t.time + t.plate}>
                    <td className="num">{t.time}</td>
                    <td>
                      <strong>{t.plate}</strong>
                    </td>
                    <td>{t.cls}</td>
                    <td className="r num">{formatMoney(t.amount)}</td>
                    <td>{t.method}</td>
                    <td>
                      {t.ok ? (
                        <StatusPill status="ok" className="pill--plain">
                          Paid
                        </StatusPill>
                      ) : (
                        <StatusPill status="fault" className="pill--plain">
                          Declined
                        </StatusPill>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}

// Local demo data is generated per lane and refreshed every five seconds until
// GET /lanes/:laneId supplies the live device, event, and transaction stream.
const MOCK_PLATES = ['GW 1182-21', 'GT 7731-19', 'GR 1290-20', 'AS 5520-18', 'GN 0071-22', 'GE 4410-20', 'WR 2291-19', 'GR 7734-21'];
const MOCK_TARIFFS = [300, 600, 1000, 1300, 2840];
const MOCK_METHODS = ['RFID', 'Cash', 'Card', 'MoMo'];

function makeLiveLaneDetail(lane: (typeof lanes)[number], tick: number) {
  const queue = Math.max(0, lane.queue + ((tick + lane.n) % 3) - 1);
  const now = Date.now();
  const eventTime = (secondsAgo: number) => new Date(now - secondsAgo * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const start = (lane.n * 3 + tick) % MOCK_PLATES.length;
  const transactions = Array.from({ length: 5 }, (_, index) => {
    const cls = ((lane.n + tick + index) % MOCK_TARIFFS.length) + 1;
    return {
      time: new Date(now - index * 3 * 60_000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      plate: MOCK_PLATES[(start + index) % MOCK_PLATES.length]!,
      cls,
      amount: MOCK_TARIFFS[cls - 1]!,
      method: MOCK_METHODS[(lane.n + tick + index) % MOCK_METHODS.length]!,
      ok: lane.status !== 'fault' || index !== 0
    };
  });
  const anprOffline = lane.sensors.includes('OFFLINE');

  return {
    devices: [
      { name: 'Gate actuator', status: lane.status, word: lane.gate, detail: `Last signal ${eventTime(2)}` },
      {
        name: 'RFID reader',
        status: lane.status === 'closed' ? ('closed' as const) : ('ok' as const),
        word: lane.status === 'closed' ? 'Offline' : 'OK',
        detail: lane.status === 'closed' ? 'Lane closed for maintenance' : `Last read ${eventTime(1)}`
      },
      {
        name: 'ANPR camera',
        status: lane.status === 'closed' ? ('closed' as const) : anprOffline ? ('warning' as const) : ('ok' as const),
        word: lane.status === 'closed' ? 'Offline' : anprOffline ? 'OFFLINE' : 'OK',
        detail: anprOffline
          ? 'Camera connection lost; RFID remains active'
          : lane.status === 'closed'
            ? 'Unavailable while lane is closed'
            : 'Read rate 98.6% today'
      },
      {
        name: 'Queue',
        status: queue >= 4 ? ('warning' as const) : ('ok' as const),
        word: `${queue} vehicle${queue === 1 ? '' : 's'}`,
        detail: queue ? `Live queue estimate · avg wait ${queue} min` : 'No vehicles waiting'
      }
    ],
    timeline: [
      { time: eventTime(0), tone: lane.status, text: `Lane ${lane.n}: ${lane.gate}` },
      { time: eventTime(5), tone: anprOffline ? ('warning' as const) : ('ok' as const), text: `Sensors: ${lane.sensors}` },
      {
        time: eventTime(12),
        tone: 'brand' as const,
        text: lane.attendant ? `Attendant on lane: ${lane.attendant}` : `Automated lane monitoring active · ${lane.type}`
      },
      {
        time: eventTime(20),
        tone: queue >= 4 ? ('warning' as const) : ('ok' as const),
        text: `${queue} vehicle${queue === 1 ? '' : 's'} currently in queue`
      }
    ],
    transactions
  };
}
