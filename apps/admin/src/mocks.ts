/**
 * Mock data for the admin console. Values copied from designs/v2 so screens match the PNGs.
 * Each export names the endpoint that replaces it (docs/BACKEND.md §2). Money is integer pesewas.
 * TODO(api): replace each block with a fetch; keep the shapes or adapt in one mapper.
 */
import type { Status } from '@etms/web-ui';

/** Session — POST /auth/login (+ TOTP) */
export const me = { name: 'Esi Mensah', initials: 'EM', role: 'System Administrator', email: 'esi.mensah@etms.gov.gh' };

/** Sidebar counters — GET /plazas/:id/lanes (alerts) + GET /exceptions?status=OPEN (count) */
export const navCounts = { lanes: 1, exceptions: 12 };
export const plaza = { name: 'Accra–Tema Plaza', lanesOpen: 7, lanes: 8 };

/** WF-07 KPIs — GET /reports/live */
export const liveKpis = {
  traffic: { value: '2,940 /h', delta: '▲ 6% vs same hour last week', spark: [5, 6, 6, 7, 8, 8, 9, 9, 10, 11] },
  revenue: { valuePesewas: 3841000, delta: '▲ 3.1% vs last Wednesday', spark: [3, 4, 5, 5, 6, 7, 7, 8, 9, 10] },
  exceptions: { value: '12', delta: '4 older than 1 hour', spark: [2, 3, 3, 4, 4, 5, 6, 7, 8, 9] },
  p95: { value: '318 ms', delta: 'Target < 500 ms (NFR-01)', spark: [7, 8, 7, 8, 9, 8, 7, 8, 8, 7] }
};

export interface LaneCard {
  id: string;
  n: number;
  type: 'RFID' | 'Mixed' | 'Assisted';
  status: Status;
  word: string;
  queue: number;
  attendant?: string;
  gate: string;
  sensors: string;
  throughput: string;
  p95: string;
}

/** WF-07 plaza view — GET /plazas/:id/lanes */
export const lanes: LaneCard[] = [
  { id: 'L1', n: 1, type: 'RFID', status: 'ok', word: 'OK', queue: 0, gate: 'Cycling normally', sensors: 'OK · OK', throughput: '412 veh/h', p95: '290 ms' },
  { id: 'L2', n: 2, type: 'RFID', status: 'ok', word: 'OK', queue: 1, gate: 'Cycling normally', sensors: 'OK · OK', throughput: '398 veh/h', p95: '305 ms' },
  { id: 'L3', n: 3, type: 'Mixed', status: 'ok', word: 'OK', queue: 2, gate: 'Cycling normally', sensors: 'OK · OK', throughput: '366 veh/h', p95: '322 ms' },
  {
    id: 'L4',
    n: 4,
    type: 'Assisted',
    status: 'fault',
    word: 'FAULT',
    queue: 6,
    attendant: 'Kwabena A. (B-1047)',
    gate: 'FAULT – held open since 10:43',
    sensors: 'OK · OK',
    throughput: '0 veh/h',
    p95: '—'
  },
  { id: 'L5', n: 5, type: 'Mixed', status: 'ok', word: 'OK', queue: 1, gate: 'Cycling normally', sensors: 'OK · OK', throughput: '371 veh/h', p95: '311 ms' },
  {
    id: 'L6',
    n: 6,
    type: 'Assisted',
    status: 'ok',
    word: 'OK',
    queue: 2,
    attendant: 'Abena K. (B-1052)',
    gate: 'Cycling normally',
    sensors: 'OK · OK',
    throughput: '188 veh/h',
    p95: '—'
  },
  {
    id: 'L7',
    n: 7,
    type: 'Mixed',
    status: 'warning',
    word: 'WARN',
    queue: 2,
    gate: 'Cycling normally',
    sensors: 'OK · OFFLINE',
    throughput: '301 veh/h',
    p95: '341 ms'
  },
  {
    id: 'L8',
    n: 8,
    type: 'Mixed',
    status: 'closed',
    word: 'CLOSED',
    queue: 0,
    gate: 'Closed for maintenance',
    sensors: '— · —',
    throughput: '0 veh/h',
    p95: '—'
  }
];

/** WF-07 active alerts — part of GET /plazas/:id/lanes; ack via POST /alerts/:id/ack */
export const alerts: Array<{ id: string; status: Status; word: string; time: string; lane: string; text: string }> = [
  { id: 'AL-1', status: 'fault', word: 'Fault', time: '10:42', lane: 'Lane 4', text: 'Gate fault – barrier did not close. Held open by attendant.' },
  { id: 'AL-2', status: 'warning', word: 'Warning', time: '10:15', lane: 'Lane 7', text: 'ANPR camera offline – plates not being read; RFID still working.' }
];

/** WF-07a lane detail — GET /lanes/:laneId */
export const laneDetail = {
  devices: [
    { name: 'Gate actuator', status: 'fault' as Status, word: 'FAULT – held OPEN', detail: 'Manual override since 10:43' },
    { name: 'RFID reader', status: 'ok' as Status, word: 'OK', detail: 'Last read 10:41:58' },
    { name: 'ANPR camera', status: 'ok' as Status, word: 'OK', detail: 'Read rate 98.6% today' },
    { name: 'Queue', status: 'warning' as Status, word: '6 vehicles', detail: 'Avg wait 3 min 10 s' }
  ],
  timeline: [
    { time: '10:42:10', tone: 'fault' as const, text: 'Gate fault – barrier did not reach closed position' },
    { time: '10:42:15', tone: 'warning' as const, text: 'Attendant notified on kiosk (WF-06)' },
    { time: '10:43:02', tone: 'brand' as const, text: 'Force OPEN applied by B-1047 · reason: barrier jammed' },
    { time: '10:44:07', tone: 'warning' as const, text: 'Exception EX-2026-00931 raised – insufficient balance' }
  ],
  transactions: [
    { time: '10:44', plate: 'GW 1182-21', cls: 1, amount: 300, method: 'RFID', ok: false },
    { time: '10:41', plate: 'GT 7731-19', cls: 2, amount: 600, method: 'Cash', ok: true },
    { time: '10:39', plate: 'GR 1290-20', cls: 1, amount: 300, method: 'Card', ok: true },
    { time: '10:36', plate: 'AS 5520-18', cls: 3, amount: 1000, method: 'MoMo', ok: true },
    { time: '10:33', plate: 'GN 0071-22', cls: 1, amount: 300, method: 'RFID', ok: true }
  ]
};

export type CaseStatus = 'OPEN' | 'NOTICE_SENT' | 'REFERRED' | 'RESOLVED';
export interface ExceptionCase {
  id: string;
  plate: string | null;
  reason: string;
  due: number;
  age: string;
  status: CaseStatus;
  lane: string;
  time: string;
  account: string;
  graceEnds: string;
  /** Evidence still. Placeholder photo until the API returns a signed imageRef URL. */
  photo: string;
}

/** A-09 — GET /exceptions?status= · GET /exceptions/:id */
export const exceptions: ExceptionCase[] = [
  {
    id: 'EX-2026-00931',
    photo: '/images/suv-black-street.jpg',
    plate: 'GW 1182-21',
    reason: 'Insufficient balance',
    due: 300,
    age: '12 min',
    status: 'OPEN',
    lane: 'Lane 4',
    time: '10:44',
    account: 'Kofi Boateng · ACC-20931',
    graceEnds: '21 Nov 2026'
  },
  {
    id: 'EX-2026-00930',
    photo: '/images/white-car-back.jpg',
    plate: null,
    reason: 'Plate unreadable (glare)',
    due: 500,
    age: '48 min',
    status: 'OPEN',
    lane: 'Lane 7',
    time: '10:08',
    account: 'Not matched',
    graceEnds: '21 Nov 2026'
  },
  {
    id: 'EX-2026-00927',
    photo: '/images/bus-roadside.jpg',
    plate: 'AS 5520-18',
    reason: 'Unregistered vehicle',
    due: 1000,
    age: '2 h',
    status: 'OPEN',
    lane: 'Lane 3',
    time: '08:51',
    account: 'Not registered',
    graceEnds: '21 Nov 2026'
  },
  {
    id: 'EX-2026-00911',
    photo: '/images/car-rear.jpg',
    plate: 'GE 4410-20',
    reason: 'Card declined',
    due: 600,
    age: '1 d',
    status: 'NOTICE_SENT',
    lane: 'Lane 6',
    time: '13 Nov, 17:20',
    account: 'Not registered',
    graceEnds: '20 Nov 2026'
  },
  {
    id: 'EX-2026-00874',
    photo: '/images/pickup-white.jpg',
    plate: 'WR 2291-19',
    reason: 'Unregistered vehicle',
    due: 1300,
    age: '9 d',
    status: 'REFERRED',
    lane: 'Lane 2',
    time: '5 Nov, 08:02',
    account: 'Not registered',
    graceEnds: '12 Nov 2026'
  },
  {
    id: 'EX-2026-00902',
    photo: '/images/truck-highway.jpg',
    plate: 'GR 7734-21',
    reason: 'Tag could not be read',
    due: 300,
    age: '2 d',
    status: 'RESOLVED',
    lane: 'Lane 1',
    time: '12 Nov, 07:10',
    account: 'Yaw Darko · ACC-18820',
    graceEnds: '19 Nov 2026'
  }
];

/** WF-08 — GET /reports/traffic-revenue?from&to&plaza&groupBy */
export const report = {
  totals: {
    vehicles: '48,210',
    vehiclesDelta: '▲ 4.2% on last week',
    revenuePesewas: 25143200,
    revenueDelta: '▲ 3.8% on last week',
    exceptions: '312',
    exceptionsNote: '0.65% of crossings',
    rfid: '71%',
    rfidDelta: '▲ up from 68%'
  },
  byDay: [
    { label: 'Sun 1', value: 31.2 },
    { label: 'Mon 2', value: 36.8 },
    { label: 'Tue 3', value: 37.5 },
    { label: 'Wed 4', value: 36.1 },
    { label: 'Thu 5', value: 38.9 },
    { label: 'Fri 6', value: 41.7 },
    { label: 'Sat 7', value: 29.2 }
  ],
  byClass: [
    { cls: '1 · Car / SUV', vehicles: '31,940', revenue: '95,820' },
    { cls: '2 · Minibus / Trotro', vehicles: '9,120', revenue: '54,720' },
    { cls: '3 · Bus / Coach', vehicles: '3,410', revenue: '34,100' },
    { cls: '4 · Light truck', vehicles: '2,560', revenue: '33,280' },
    { cls: '5 · Heavy truck', vehicles: '1,180', revenue: '33,512' }
  ]
};

/** WF-09 — GET /tariffs · GET /tariffs/history */
export const tariffs = [
  { cls: 1, desc: 'Car / SUV', rate: 300, effective: '6 Jan 2026' },
  { cls: 2, desc: 'Minibus / Trotro', rate: 600, effective: '6 Jan 2026' },
  { cls: 3, desc: 'Bus / Coach', rate: 1000, effective: '6 Jan 2026' },
  { cls: 4, desc: 'Light truck', rate: 1300, effective: '6 Jan 2026' },
  { cls: 5, desc: 'Heavy truck', rate: 2840, effective: '6 Jan 2026' }
];
export const tariffHistory = [
  { date: '6 Jan 2026', text: 'Class 2: GH₵ 5.00 → GH₵ 6.00', by: 'Esi Mensah' },
  { date: '6 Jan 2026', text: 'Class 1: GH₵ 2.50 → GH₵ 3.00', by: 'Esi Mensah' }
];

/** Driver accounts tab — GET /admin/drivers (no V2 design; built from table pattern) */
export const drivers = [
  { name: 'Ama Owusu', phone: '0241234521', account: 'ACC-20412', vehicles: 'GR 4521-22 · GT 3108-24', balance: 4200, status: 'ok' as Status, word: 'Active' },
  { name: 'Kofi Boateng', phone: '0551209931', account: 'ACC-20931', vehicles: 'GW 1182-21', balance: 120, status: 'warning' as Status, word: 'Low balance' },
  { name: 'Yaw Darko', phone: '0207718820', account: 'ACC-18820', vehicles: 'GR 7734-21', balance: 15550, status: 'ok' as Status, word: 'Active' },
  { name: 'Efua Sarpong', phone: '0277400118', account: 'ACC-17004', vehicles: 'GE 9001-23', balance: 0, status: 'closed' as Status, word: 'Suspended' }
];

/** A-10 — GET /admin/staff */
export const staff = [
  { name: 'Esi Mensah', sub: 'esi.mensah@etms.gov.gh', role: 'System administrator', lane: 'All', twoStep: 'On', status: 'ok' as Status, word: 'Active' },
  { name: 'Kwabena Asante', sub: 'Badge B-1047', role: 'Toll attendant', lane: 'Lane 4', twoStep: 'Badge + PIN', status: 'ok' as Status, word: 'On shift' },
  { name: 'Abena Kusi', sub: 'Badge B-1052', role: 'Toll attendant', lane: 'Lane 6', twoStep: 'Badge + PIN', status: 'ok' as Status, word: 'On shift' },
  {
    name: 'Nana Adjei',
    sub: 'nana.adjei@etms.gov.gh',
    role: 'Finance / audit officer',
    lane: '—',
    twoStep: 'On',
    status: 'warning' as Status,
    word: 'Invite pending'
  }
];

/** "What each role can do" — mirrors docs/ACCESS.md §2 (keep in sync with services/api/src/auth/rbac.ts) */
export const permissionMatrix: Array<{ perm: string; attendant: boolean | string; finance: boolean | string; admin: boolean | string }> = [
  { perm: 'Take manual payments, void before confirm', attendant: true, finance: false, admin: false },
  { perm: "Override own lane's gate", attendant: true, finance: false, admin: true },
  { perm: 'View lanes and alerts', attendant: 'Own lane', finance: false, admin: true },
  { perm: 'Reports and exports', attendant: false, finance: true, admin: true },
  { perm: 'Schedule tariffs', attendant: false, finance: false, admin: true },
  { perm: 'Manage driver and staff accounts', attendant: false, finance: false, admin: true },
  { perm: 'Read audit log', attendant: false, finance: true, admin: true }
];

/** A-11 — GET /audit-events?from&action&actor&q */
export const auditEvents: Array<{
  time: string;
  who: string;
  role: string;
  action: string;
  tone: Status | 'brand' | 'neutral';
  detail: string;
  source: string;
}> = [
  {
    time: '10:51:30',
    who: 'Esi Mensah',
    role: 'Admin',
    action: 'Alert resolved',
    tone: 'ok',
    detail: 'Lane 4 gate fault marked resolved',
    source: 'Admin console'
  },
  {
    time: '10:44:07',
    who: 'System',
    role: '',
    action: 'Exception raised',
    tone: 'warning',
    detail: 'EX-2026-00931 · GW 1182-21 · insufficient balance · evidence saved',
    source: 'Lane 4 controller'
  },
  {
    time: '10:43:02',
    who: 'Kwabena A.',
    role: 'B-1047',
    action: 'Gate override',
    tone: 'fault',
    detail: 'Force OPEN · reason: barrier jammed · lane clear confirmed · held 2.0 s',
    source: 'Lane 4 kiosk'
  },
  {
    time: '10:41:12',
    who: 'Kwabena A.',
    role: 'B-1047',
    action: 'Manual payment',
    tone: 'brand',
    detail: 'GT 7731-19 · Class 2 · GH₵ 6.00 cash · change GH₵ 4.00 · RC-2026-118205',
    source: 'Lane 4 kiosk'
  },
  {
    time: '09:12:44',
    who: 'Esi Mensah',
    role: 'Admin',
    action: 'Tariff scheduled',
    tone: 'brand',
    detail: 'Class 2 · GH₵ 6.00 → GH₵ 7.00 · effective 1 Dec 2026, 00:00',
    source: 'Admin console'
  },
  {
    time: '08:30:05',
    who: 'Esi Mensah',
    role: 'Admin',
    action: 'Sign in',
    tone: 'neutral',
    detail: 'Password + authenticator code · new device trusted 12 h',
    source: 'Accra · Chrome'
  },
  {
    time: '06:58:31',
    who: 'Kwabena A.',
    role: 'B-1047',
    action: 'Shift start',
    tone: 'neutral',
    detail: 'Lane 4 opened · float GH₵ 200.00 · printer paper low',
    source: 'Lane 4 kiosk'
  }
];

/** Camera feeds — placeholders until the API serves stream / snapshot URLs (TODO(api): GET /lanes/:laneId/cameras). */
export const plazaCameras = [
  {
    name: 'Plaza overview',
    src: '/images/aerial-toll-gate.jpg',
    alt: 'Aerial view of the motorway and toll plaza',
    caption: 'Plaza overview camera',
    position: '50% 60%'
  },
  {
    name: 'South approach',
    src: '/images/toll-plaza-dusk.jpg',
    alt: 'Toll booths on the south approach at dusk with traffic light trails',
    caption: 'South approach camera',
    position: '45% 50%'
  },
  {
    name: 'Gantry · north',
    src: '/images/traffic-camera.jpg',
    alt: 'Camera gantry on a pole above the northbound approach',
    caption: 'North gantry camera',
    position: '50% 45%'
  }
];

const ANPR_STILLS = ['suv-black-street', 'car-rear', 'white-car-back', 'van-road', 'bus-roadside', 'pickup-white', 'truck-highway', 'car-rear'];

/** Cameras for one lane. The ANPR still differs per lane (placeholder photos; TODO(api): GET /lanes/:laneId/cameras). */
export function laneCameras(n: number) {
  const still = ANPR_STILLS[(n - 1) % ANPR_STILLS.length] ?? 'car-rear';
  return [
    { name: `Lane ${n} · ANPR`, src: `/images/${still}.jpg`, alt: `Lane ${n} number-plate camera showing the last vehicle`, caption: `Lane ${n} ANPR camera` },
    {
      name: 'Gantry',
      src: '/images/traffic-camera.jpg',
      alt: 'Camera gantry above the lane approach',
      caption: `Lane ${n} gantry camera`,
      position: '50% 45%'
    },
    {
      name: 'Approach',
      src: '/images/toll-plaza-dusk.jpg',
      alt: 'Toll booths and approach lanes at dusk',
      caption: 'Plaza approach camera',
      position: '45% 50%'
    }
  ];
}
