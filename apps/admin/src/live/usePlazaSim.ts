/**
 * Live plaza simulation for the lane monitor (mock mode only).
 * Vehicles arrive and clear the gate every couple of seconds, queues build and drain, busy lanes
 * flip to "QUEUE", Lane 7's ANPR camera drops in and out, KPIs tick and sparklines scroll.
 * TODO(api): replace with GET /plazas/:id/lanes polling (2 s) or an SSE stream; keep the same shape.
 */
import { useEffect, useRef, useState } from 'react';
import type { Status } from '@etms/web-ui';
import { lanes as seedLanes, liveKpis, type LaneCard } from '../mocks.ts';

export type VehicleClassNo = 1 | 2 | 3 | 4 | 5;
export interface SimCar {
  id: number;
  cls: VehicleClassNo;
}
export interface SimLane extends LaneCard {
  cars: SimCar[];
  /** Increments each time a vehicle clears the gate (used to replay the gate-flash animation). */
  passes: number;
  vph: number;
  anprOnline: boolean;
}
export interface SimKpis {
  trafficPerHour: number;
  revenuePesewas: number;
  exceptions: number;
  p95: number;
  sparks: { traffic: number[]; revenue: number[]; exceptions: number[]; p95: number[] };
}

const FARE: Record<VehicleClassNo, number> = { 1: 300, 2: 600, 3: 1000, 4: 1300, 5: 2840 };
const ARRIVE: Record<LaneCard['type'], number> = { RFID: 0.55, Mixed: 0.5, Assisted: 0.42 };
const CLEAR: Record<LaneCard['type'], number> = { RFID: 0.7, Mixed: 0.55, Assisted: 0.4 };
const MAX_QUEUE = 7;

let carSeq = 0;
function randomClass(): VehicleClassNo {
  const r = Math.random();
  return r < 0.62 ? 1 : r < 0.8 ? 2 : r < 0.9 ? 3 : r < 0.97 ? 4 : 5;
}
function parseVph(s: string): number {
  const n = Number.parseInt(s, 10);
  return Number.isFinite(n) ? n : 0;
}

function statusFor(lane: SimLane): { status: Status; word: string; gate: string; sensors: string } {
  if (lane.id === 'L8') return { status: 'closed', word: 'CLOSED', gate: lane.gate, sensors: '— · —' };
  if (lane.id === 'L4') return { status: 'fault', word: 'FAULT', gate: 'FAULT – held open since 10:43', sensors: 'OK · OK' };
  const sensors = `OK · ${lane.anprOnline ? 'OK' : 'OFFLINE'}`;
  if (!lane.anprOnline) return { status: 'warning', word: 'WARN', gate: 'Cycling normally', sensors };
  if (lane.cars.length >= 4) return { status: 'warning', word: 'QUEUE', gate: 'Cycling normally · queue building', sensors };
  return { status: 'ok', word: 'OK', gate: 'Cycling normally', sensors };
}

function seed(): SimLane[] {
  return seedLanes.map((l) => {
    const cars = Array.from({ length: l.queue }, () => ({ id: ++carSeq, cls: randomClass() }));
    const lane: SimLane = { ...l, cars, passes: 0, vph: parseVph(l.throughput), anprOnline: l.id !== 'L7' };
    return { ...lane, ...statusFor(lane) };
  });
}

function push(xs: number[], v: number): number[] {
  return [...xs.slice(1), v];
}

export function usePlazaSim(): { lanes: SimLane[]; kpis: SimKpis; updatedAt: number } {
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [lanes, setLanes] = useState<SimLane[]>(seed);
  const [kpis, setKpis] = useState<SimKpis>(() => ({
    trafficPerHour: 2940,
    revenuePesewas: liveKpis.revenue.valuePesewas,
    exceptions: Number(liveKpis.exceptions.value),
    p95: 318,
    sparks: {
      traffic: [...liveKpis.traffic.spark],
      revenue: [...liveKpis.revenue.spark],
      exceptions: [...liveKpis.exceptions.spark],
      p95: [...liveKpis.p95.spark]
    }
  }));
  const [updatedAt, setUpdatedAt] = useState(() => Date.now());
  const tick = useRef(0);

  useEffect(() => {
    const timer = window.setInterval(
      () => {
        tick.current += 1;
        const t = tick.current;
        let revenue = 0;
        let newExceptions = 0;
        let passed = 0;

        setLanes((current) =>
          current.map((lane) => {
            if (lane.status === 'closed') return lane;
            let cars = lane.cars;
            let passes = lane.passes;
            let anprOnline = lane.anprOnline;
            const fault = lane.id === 'L4';

            // Lane 7's camera drops out and recovers every ~20–30 s.
            if (lane.id === 'L7' && t % 11 === 0) anprOnline = !anprOnline;

            // A vehicle clears the gate.
            const clearChance = fault ? 0.18 : CLEAR[lane.type];
            if (cars.length > 0 && Math.random() < clearChance) {
              const [front, ...rest] = cars;
              cars = rest;
              passes += 1;
              passed += 1;
              if (front) revenue += fault ? 0 : FARE[front.cls];
              if (fault) newExceptions += 1; // waved through on a held-open gate → exception with evidence
            }
            // A vehicle arrives at the back of the queue.
            const arriveChance = fault ? 0.4 : ARRIVE[lane.type];
            if (cars.length < MAX_QUEUE && Math.random() < arriveChance) {
              cars = [...cars, { id: ++carSeq, cls: randomClass() }];
            }

            const drift = 1 + (Math.random() - 0.5) * 0.04;
            const vph = fault ? 0 : Math.max(40, Math.round(lane.vph * drift + (passes > lane.passes ? 4 : -1)));
            const next: SimLane = { ...lane, cars, passes, anprOnline, vph, queue: cars.length, throughput: `${vph} veh/h` };
            return { ...next, ...statusFor(next) };
          })
        );

        setKpis((k) => {
          const trafficPerHour = Math.max(2400, Math.round(k.trafficPerHour * (1 + (Math.random() - 0.48) * 0.02) + passed * 3));
          const p95 = Math.min(380, Math.max(270, Math.round(k.p95 + (Math.random() - 0.5) * 18)));
          const next: SimKpis = {
            trafficPerHour,
            revenuePesewas: k.revenuePesewas + revenue,
            exceptions: k.exceptions + newExceptions,
            p95,
            sparks: k.sparks
          };
          if (t % 3 === 0) {
            next.sparks = {
              traffic: push(k.sparks.traffic, trafficPerHour / 300),
              revenue: push(k.sparks.revenue, (k.sparks.revenue.at(-1) ?? 8) * 0.7 + (revenue / 100) * 0.3 + 1),
              exceptions: push(k.sparks.exceptions, Math.min(12, 4 + newExceptions * 3 + Math.random() * 4)),
              p95: push(k.sparks.p95, p95 / 40)
            };
          }
          return next;
        });
        setUpdatedAt(Date.now());
      },
      reduced ? 4000 : 1800
    );
    return () => window.clearInterval(timer);
  }, [reduced]);

  return { lanes, kpis, updatedAt };
}

/** "updated 1 s ago", re-rendered every second. */
export function useAgo(since: number): string {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const s = Math.max(0, Math.round((now - since) / 1000));
  return s <= 0 ? 'just now' : `${s} s ago`;
}
