/**
 * Mock data for the kiosk screens. Values copied from designs/v2 (WF-04, WF-06, A-08).
 * Each block names the API call that replaces it (docs/BACKEND.md §2). Amounts are integer pesewas.
 * TODO(api): replace with real calls; keep the shapes.
 */
import type { ExceptionType, VehicleClass } from '@etms/shared';

export type CheckState = 'ok' | 'warning' | 'fault';

/** GET /lanes/:laneId/status — header strip */
export const laneStatus = {
  laneId: 'L4',
  laneNumber: 4,
  laneType: 'Assisted',
  plaza: 'Accra–Tema Plaza',
  gate: 'CLOSED' as 'CLOSED' | 'OPEN' | 'FAULT' | 'MANUAL',
  rfid: 'OK' as 'OK' | 'OFFLINE',
  anpr: 'OK' as 'OK' | 'OFFLINE',
  queue: 3
};

/** Session from POST /auth/login (badge + PIN). */
export const attendant = { name: 'Kwabena Asante', short: 'Kwabena A.', badge: 'B-1047', initials: 'KA', tappedAt: '06:57' };

/** GET /tariffs (active) — fare per class. */
export const fares: Record<VehicleClass, number> = {
  CLASS_1: 300,
  CLASS_2: 600,
  CLASS_3: 1000,
  CLASS_4: 1300,
  CLASS_5: 2840
};

export interface LaneVehicle {
  plate: string | null;
  confidence: number | null;
  vehicleClass: VehicleClass | null;
  capturedAt: string;
  tag: 'RFID' | 'NO_TAG';
  note?: { tone: 'warning' | 'info' | 'muted'; text: string };
  /** Pre-read camera still (placeholder photo until the lane controller sends imageRef). */
  photo?: string;
}

/** Current vehicle + "Up next" — pushed by the lane controller via the toll engine. */
export const currentVehicle: LaneVehicle = {
  plate: 'GT 7731-19',
  confidence: 99,
  vehicleClass: 'CLASS_2',
  capturedAt: '10:41:07',
  tag: 'NO_TAG',
  photo: '/images/van-road.jpg'
};

export const upNext: LaneVehicle[] = [
  {
    plate: 'GW 1182-21',
    confidence: 97,
    vehicleClass: 'CLASS_1',
    capturedAt: '10:41:20',
    tag: 'RFID',
    note: { tone: 'warning', text: 'Low balance' },
    photo: '/images/suv-black-street.jpg'
  },
  {
    plate: 'AS 5520-18',
    confidence: 96,
    vehicleClass: 'CLASS_3',
    capturedAt: '10:41:31',
    tag: 'NO_TAG',
    note: { tone: 'muted', text: 'Cash expected' },
    photo: '/images/bus-roadside.jpg'
  },
  {
    plate: null,
    confidence: null,
    vehicleClass: null,
    capturedAt: '10:41:40',
    tag: 'NO_TAG',
    note: { tone: 'info', text: 'Will ask on arrival' },
    photo: '/images/truck-highway.jpg'
  }
];

export const lastTransaction = { plate: 'GR 1290-20', vehicleClass: 'Class 1', amount: 300, method: 'Card', time: '10:39' };

/** A-08 lane self-checks — GET /lanes/:laneId/status?checks=true */
export const laneChecks: Array<{ id: string; name: string; detail: string; state: CheckState }> = [
  { id: 'gate', name: 'Gate actuator', detail: 'Opened and closed in 1.8 s', state: 'ok' },
  { id: 'rfid', name: 'RFID reader', detail: 'Test tag read 0042 0000 0001', state: 'ok' },
  { id: 'anpr', name: 'ANPR camera', detail: 'Test plate read at 98% confidence', state: 'ok' },
  { id: 'printer', name: 'Receipt printer', detail: 'Paper low – about 40 receipts left', state: 'warning' },
  { id: 'terminal', name: 'Card / MoMo terminal', detail: 'Connected to gateway', state: 'ok' },
  { id: 'tariffs', name: 'Tariffs', detail: 'Version 2026-01-06 · synced 06:55', state: 'ok' }
];
export const openingFloat = 20000;

/** Exception raised on this lane — WF-05 (GET /exceptions/:id). */
export const activeException: {
  caseNumber: string;
  type: ExceptionType;
  plate: string;
  vehicleClass: VehicleClass;
  amount: number;
  account: string;
  balance: number;
  time: string;
} = {
  caseNumber: 'EX-2026-00931',
  type: 'INSUFFICIENT_BALANCE',
  plate: 'GW 1182-21',
  vehicleClass: 'CLASS_1',
  amount: 300,
  account: 'Kofi Boateng · ACC-20931',
  balance: 120,
  time: '10:44'
};

/** WF-06 — gate fault that opens the override dialog. */
export const gateFault = { gate: 4, at: '10:42', message: 'The barrier did not reach the closed position at 10:42.' };
export const overrideReasons = ['Barrier jammed', 'Sensor fault', 'Emergency vehicle', 'Power failure', 'Instructed by supervisor'];
