/**
 * Change vehicle class (part of WF-04). FR-ETMS-07. Recognition over recall (HE-14):
 * the attendant picks from the list with fares shown; nothing is typed.
 * TODO(api): class override is sent with the manual payment and audited.
 */
import { VEHICLE_CLASSES, formatMoney, type VehicleClass } from '@etms/shared';
import { Dialog } from '@etms/web-ui';
import { fares } from '../mocks.ts';

export function ChangeClassDialog({ current, onSelect, onClose }: { current: VehicleClass; onSelect: (c: VehicleClass) => void; onClose: () => void }) {
  return (
    <Dialog title="Change vehicle class" description="Pick what you see at the booth. The change is logged with your badge." onClose={onClose}>
      <div role="radiogroup" aria-label="Vehicle class" style={{ display: 'grid', gap: 10 }}>
        {(Object.keys(VEHICLE_CLASSES) as VehicleClass[]).map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={c === current}
            className="choice"
            style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 20px' }}
            onClick={() => onSelect(c)}
          >
            <span>{VEHICLE_CLASSES[c]}</span>
            <span className="num">{formatMoney(fares[c])}</span>
          </button>
        ))}
      </div>
      <button type="button" className="btn btn--outline btn--lg btn--block" onClick={onClose}>
        Cancel
      </button>
    </Dialog>
  );
}
