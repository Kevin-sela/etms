/** Fictional demo data matching the design canvas. Run: pnpm --filter @etms/api prisma:seed */
import { PrismaClient, type LaneType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const plaza = await prisma.plaza.create({ data: { name: 'Accra–Tema Plaza', location: 'Accra–Tema Motorway' } });
  const types: LaneType[] = ['RFID_ONLY', 'RFID_ONLY', 'MIXED', 'ASSISTED', 'MIXED', 'ASSISTED', 'MIXED', 'MIXED'];
  const lanes = [];
  for (const [i, laneType] of types.entries()) {
    lanes.push(await prisma.lane.create({
      data: { plazaId: plaza.id, number: i + 1, laneType, status: i === 7 ? 'MAINTENANCE' : 'OPEN', gate: { create: {} } }
    }));
  }

  const jan6 = new Date('2026-01-06T00:00:00Z');
  const rates: [string, string][] = [['CLASS_1', '3.00'], ['CLASS_2', '6.00'], ['CLASS_3', '10.00'], ['CLASS_4', '13.00'], ['CLASS_5', '28.40']];
  for (const [vehicleClass, amount] of rates) {
    await prisma.tollRate.create({ data: { vehicleClass: vehicleClass as never, amount, effectiveFrom: jan6 } });
  }

  await prisma.driver.create({
    data: {
      fullName: 'Ama Owusu', phone: '+233241234521', email: 'ama.owusu@example.com', prefs: { create: {} },
      account: { create: { balance: '46.50', vehicles: { create: {
        plateNumber: 'GR 4521-22', vehicleClass: 'CLASS_1', makeModel: 'Toyota Corolla',
        tags: { create: { tagNumber: '004277815531', status: 'ACTIVE', activatedAt: new Date() } }
      } } } }
    }
  });

  await prisma.staffUser.create({ data: { name: 'Kwabena Asante', badgeNo: 'B-1047', role: 'ATTENDANT', assignedLaneId: lanes[3]!.id } });
  await prisma.staffUser.create({ data: { name: 'Esi Mensah', email: 'esi.mensah@etms.example', role: 'ADMIN' } });
  // Password/PIN/TOTP hashes are set through the invite flow, never seeded.
  console.log('Seeded plaza, 8 lanes, 5 tariffs, 1 driver, 2 staff.');
}

main().finally(() => prisma.$disconnect());
