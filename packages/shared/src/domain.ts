/** Domain enums and DTOs shared by API and apps. Keep in sync with prisma/schema.prisma. */

export const VEHICLE_CLASSES = {
  CLASS_1: 'Class 1 – Car / SUV',
  CLASS_2: 'Class 2 – Minibus / Trotro',
  CLASS_3: 'Class 3 – Bus / Coach',
  CLASS_4: 'Class 4 – Light truck',
  CLASS_5: 'Class 5 – Heavy truck'
} as const;
export type VehicleClass = keyof typeof VEHICLE_CLASSES;

export type LaneType = 'RFID_ONLY' | 'MIXED' | 'ASSISTED';
export type GateState = 'CLOSED' | 'OPENING' | 'OPEN' | 'CLOSING' | 'FAULT' | 'MANUAL';
export type PaymentMethod = 'RFID_BALANCE' | 'CASH' | 'CARD' | 'MOMO';
export type ExceptionType =
  | 'INSUFFICIENT_BALANCE'
  | 'CARD_DECLINED'
  | 'TAG_UNREADABLE'
  | 'PLATE_UNREADABLE'
  | 'UNREGISTERED_VEHICLE'
  | 'GATEWAY_TIMEOUT';
export type StaffRole = 'ATTENDANT' | 'FINANCE' | 'ADMIN';

/** Plain-language messages shown to users (HE-05: no raw codes on screen). */
export const EXCEPTION_MESSAGES: Record<ExceptionType, string> = {
  INSUFFICIENT_BALANCE: 'Insufficient balance',
  CARD_DECLINED: 'Card declined',
  TAG_UNREADABLE: 'Tag could not be read',
  PLATE_UNREADABLE: 'Plate could not be read',
  UNREGISTERED_VEHICLE: 'Vehicle is not registered',
  GATEWAY_TIMEOUT: 'Payment service did not respond'
};

/** Status words used with colour + icon (Part 1 §6.2, HE-10). */
export type StatusWord = 'OK' | 'WARNING' | 'FAULT' | 'INFO' | 'CLOSED';

export interface LaneEventInput {
  eventKey: string;
  laneId: string;
  occurredAt: string;
  tagNumber?: string;
  plate?: string;
  plateConfidence?: number;
  imageRef?: string;
}

export interface LaneDecision {
  decision: 'OPEN';
  transactionId?: string;
  receiptNumber?: string;
  exception?: { type: ExceptionType; message: string; caseNumber?: string };
  display: { plate?: string; vehicleClass?: VehicleClass; amountPesewas?: number };
}
