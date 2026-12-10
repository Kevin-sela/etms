/**
 * Lane simulator: generates RFID/ANPR events for one lane and posts them to the API.
 * Run: pnpm --filter @etms/lane-controller sim   (needs API_URL, SIM_LANE_ID, SIM_LANE_TOKEN)
 */
import { randomUUID } from 'node:crypto';
import type { LaneDecision, LaneEventInput } from '@etms/shared';
import { Gate } from './gate.ts';

const API = process.env.API_URL ?? 'http://localhost:4000/api/v1';
const LANE = process.env.SIM_LANE_ID ?? 'lane-4';
const TOKEN = process.env.SIM_LANE_TOKEN ?? '';

const vehicles = [
  { tagNumber: '004277815531', plate: 'GR 4521-22', plateConfidence: 0.99 },
  { plate: 'GT 7731-19', plateConfidence: 0.99 },
  { plate: 'G? 11', plateConfidence: 0.42 },
  { tagNumber: '000000000000', plate: 'AS 5520-18', plateConfidence: 0.97 }
];

const gate = new Gate({ send: (cmd) => console.log(`  gate ← ${cmd}`) });

async function tick(i: number) {
  const v = vehicles[i % vehicles.length]!;
  const event: LaneEventInput = { eventKey: randomUUID(), laneId: LANE, occurredAt: new Date().toISOString(), imageRef: `img/${Date.now()}.jpg`, ...v };
  const t0 = performance.now();
  try {
    const res = await fetch(`${API}/lane-events`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(event)
    });
    const d = (await res.json()) as LaneDecision;
    console.log(`${event.plate ?? '?'} → ${d.decision}${d.exception ? ` (${d.exception.message})` : ''} in ${Math.round(performance.now() - t0)} ms`);
  } catch {
    console.log(`${event.plate ?? '?'} → API unreachable: offline mode, gate fails OPEN, event buffered`);
  }
  gate.command('OPEN');
  gate.confirm('OPEN');
  setTimeout(() => { gate.cleared(); gate.command('CLOSE'); gate.confirm('CLOSED'); }, 800);
}

let i = 0;
setInterval(() => void tick(i++), 2500);
