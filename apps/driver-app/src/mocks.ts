/**
 * Driver app mock data (A1/A2). Values match designs/v2 (driver screens). Amounts in pesewas.
 * TODO(api): replace each block with the endpoint named beside it (docs/BACKEND.md §2).
 */
import type { VehicleClass } from '@etms/shared';

/** GET /me/account */
export const account = {
  name: 'Ama Owusu',
  first: 'Ama',
  initials: 'AO',
  phone: '0241234521',
  number: 'ACC-20412',
  balance: 4200,
  lowBalanceThreshold: 5000,
  status: 'Account active'
};

export interface Vehicle {
  plate: string;
  model: string;
  cls: VehicleClass;
  tag: string | null;
  active: boolean;
  /** Placeholder photo URL (the driver can add their own later). */
  photo: string;
}
/** GET /me/account (vehicles) */
export const vehicles: Vehicle[] = [
  {
    plate: 'GR 4521-22',
    model: 'Toyota Corolla',
    cls: 'CLASS_1',
    tag: '0042 7781 5531',
    active: true,
    photo: '/images/white-car-back.jpg'
  },
  { plate: 'GT 3108-24', model: 'Nissan Urvan', cls: 'CLASS_2', tag: null, active: false, photo: '/images/van-road.jpg' }
];

export type ActivityKind = 'TOLL' | 'TOPUP' | 'DISPUTE';
export interface Activity {
  id: string;
  day: 'TODAY' | 'YESTERDAY' | '12 NOV';
  kind: ActivityKind;
  title: string;
  meta: string;
  amount: number;
}
/** GET /me/crossings?cursor= (+ top-ups) */
export const activity: Activity[] = [
  { id: 'RC-2026-118230', day: 'TODAY', kind: 'TOLL', title: 'Tema Motorway · L2', meta: '07:42 · RFID · GR 4521-22', amount: -500 },
  { id: 'TU-2026-554210', day: 'TODAY', kind: 'TOPUP', title: 'Top-up · MTN MoMo', meta: '07:55 · TU-2026-554210', amount: 5000 },
  { id: 'RC-2026-117904', day: 'YESTERDAY', kind: 'TOLL', title: 'Kasoa Plaza · L1', meta: '18:10 · RFID · GR 4521-22', amount: -300 },
  { id: 'RC-2026-117512', day: 'YESTERDAY', kind: 'DISPUTE', title: 'Tema Motorway · L4', meta: '08:02 · Disputed charge', amount: -500 },
  { id: 'RC-2026-116880', day: '12 NOV', kind: 'TOLL', title: 'Tema Motorway · L2', meta: '07:39 · RFID · GR 4521-22', amount: -500 },
  { id: 'RC-2026-116744', day: '12 NOV', kind: 'TOLL', title: 'Kasoa Plaza · L3', meta: '17:55 · RFID · GR 4521-22', amount: -300 }
];
export const monthSummary = { label: 'Nov 2026', spent: 9600, crossings: 22 };

/** GET /me/receipts/:id */
export function receipt(id: string) {
  const a = activity.find((x) => x.id === id) ?? activity[0]!;
  return {
    number: a.id,
    plaza: a.title.split(' · ')[0] ?? 'Tema Motorway',
    lane: a.title.split(' · ')[1] ?? 'L2',
    when: '14 Nov 2026, 07:42',
    plate: 'GR 4521-22',
    cls: 'Class 1 – Car / SUV',
    method: 'RFID · prepaid balance',
    tag: '0042 7781 5531',
    amount: Math.abs(a.amount),
    balanceAfter: 4200,
    disputed: a.kind === 'DISPUTE'
  };
}

/** Top-up presets and methods — POST /me/topups (Idempotency-Key = topUpId) */
export const topUpPresets = [2000, 5000, 10000, 20000];
export const payMethods = [
  { id: 'MOMO', label: 'MTN MoMo · 4521', kind: 'MOMO' as const },
  { id: 'CARD', label: 'Visa · 0193', kind: 'CARD' as const }
];

/** A-06 — GET /notices/:caseId (public, case number + plate; endpoint to propose) */
export const notice = {
  caseId: 'EX-2026-00931',
  plate: 'GW 1182-21',
  cls: 'Class 1',
  crossing: 'Tema Motorway · L4 · 14 Nov, 10:44',
  reason: 'Insufficient balance',
  toll: 300,
  fee: 'GH₵ 0.00 if paid by 21 Nov',
  due: 300,
  payBy: '21 Nov 2026'
};

/** Plaza on the driver's usual route. TODO(api): public plaza status endpoint (propose in BACKEND.md). */
export const plazaStatus = {
  name: 'Accra–Tema Plaza',
  summary: '7 of 8 lanes open · Lane 8 closed for maintenance · tolls from GH₵ 3.00'
};

/** Sign-up stepper labels (A-03 → WF-01 → WF-01b). */
export const SIGN_UP_STEPS = ['Account', 'Vehicle & tag', 'Review'];
