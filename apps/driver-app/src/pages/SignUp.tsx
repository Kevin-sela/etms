/**
 * Driver sign-up, three steps. UC-01 · FR-ETMS-01 · UC-15 preferences.
 *   A-03  /sign-up          Account (designs/v2/Create account · step 1.png)
 *   WF-01 /sign-up/vehicle  Vehicle & tag — inline duplicate-tag check (HE-13); class is picked, never typed (HE-14)
 *   WF-01b /sign-up/review  Review & create account
 * TODO(api): GET /tags/:tagNumber/availability (debounced) · POST /drivers/register (OTP-verified session).
 */
import { Link, useNavigate } from 'react-router-dom';
import { VEHICLE_CLASSES, type VehicleClass } from '@etms/shared';
import { CheckIcon, InfoIcon, Plate, Spinner, StatusText, useBusy } from '@etms/web-ui';
import { AuthLayout, Stepper } from '../layout/AuthLayout.tsx';
import { SIGN_UP_STEPS } from '../mocks.ts';
import { useSignUp } from '../signup.tsx';

const TAKEN = '004277815531';
const PREFS = [
  { id: 'receipts', label: 'Toll receipts', channel: 'SMS + app' },
  { id: 'low', label: 'Low-balance alerts', channel: 'Push' },
  { id: 'news', label: 'Plaza news & closures', channel: 'Email' }
] as const;

function StepHead({ step, title }: { step: number; title: string }) {
  return (
    <div className="d-stack" style={{ gap: 16 }}>
      <Stepper step={step} labels={SIGN_UP_STEPS} />
      <div>
        <span className="eyebrow">
          Step {step} of {SIGN_UP_STEPS.length}
        </span>
        <h1 className="display d-auth__title">{title}</h1>
      </div>
    </div>
  );
}

export function SignUpAccount() {
  const navigate = useNavigate();
  const { draft, update } = useSignUp();
  return (
    <AuthLayout headline="Create your account in three steps.">
      <form
        className="d-stack d-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.name.trim()) navigate('/sign-up/vehicle');
        }}
      >
        <StepHead step={1} title="Your details" />
        <label className="field">
          <span className="label">Full name</span>
          <input className="input" autoComplete="name" value={draft.name} onChange={(e) => update({ name: e.target.value })} />
        </label>
        <div className="field">
          <span className="label">Phone number</span>
          <div className="input d-verified">
            <span className="muted">+233</span>
            <span style={{ flex: 1 }}>24 123 4521</span>
            <StatusText status="ok">Verified</StatusText>
          </div>
        </div>
        <label className="field">
          <span className="label">
            Email{' '}
            <span className="muted" style={{ fontWeight: 400 }}>
              (optional, for receipts)
            </span>
          </span>
          <input className="input" type="email" autoComplete="email" value={draft.email} onChange={(e) => update({ email: e.target.value })} />
        </label>
        <fieldset className="d-fieldset">
          <legend className="label">Send me</legend>
          {PREFS.map((p) => (
            <label key={p.id} className="check d-pref">
              <input type="checkbox" checked={draft.prefs[p.id]} onChange={(e) => update({ prefs: { ...draft.prefs, [p.id]: e.target.checked } })} />
              <span style={{ flex: 1, color: 'var(--n-900)' }}>{p.label}</span>
              <span className="muted">{p.channel}</span>
            </label>
          ))}
        </fieldset>
        <button type="submit" className="btn btn--primary btn--xl btn--block" disabled={!draft.name.trim()}>
          Continue to vehicle
        </button>
        <p className="muted" style={{ textAlign: 'center' }}>
          Already registered?{' '}
          <Link to="/sign-in" className="btn btn--link">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}

export function SignUpVehicle() {
  const navigate = useNavigate();
  const { draft, update } = useSignUp();
  const tagDigits = draft.tag.replace(/\D/g, '');
  const tagState: 'empty' | 'short' | 'taken' | 'ok' = !tagDigits ? 'empty' : tagDigits.length < 12 ? 'short' : tagDigits === TAKEN ? 'taken' : 'ok';
  const plateOk = /^[A-Z]{2} \d{1,4}-\d{2}$/.test(draft.plate.trim().toUpperCase());
  return (
    <AuthLayout headline="One tag per vehicle. Tolls paid as you pass.">
      <form
        className="d-stack d-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (plateOk && tagState === 'ok') navigate('/sign-up/review');
        }}
      >
        <StepHead step={2} title="Vehicle & tag" />
        <label className="field">
          <span className="label">Number plate</span>
          <input
            className="input"
            style={{ fontWeight: 700, letterSpacing: '0.06em' }}
            value={draft.plate}
            aria-invalid={!plateOk}
            aria-describedby="plate-hint"
            onChange={(e) => update({ plate: e.target.value.toUpperCase() })}
          />
          <span id="plate-hint" className={plateOk ? 'hint' : 'hint hint--error'}>
            {plateOk ? 'Looks right.' : 'Format: GR 4521-22'}
          </span>
        </label>
        {plateOk && <Plate number={draft.plate.trim()} size={22} prefix />}
        <label className="field">
          <span className="label">Make and model</span>
          <input className="input" value={draft.model} onChange={(e) => update({ model: e.target.value })} />
        </label>
        <fieldset className="d-fieldset d-fieldset--plain">
          <legend className="label">Vehicle class</legend>
          <div role="radiogroup" aria-label="Vehicle class" className="d-classes">
            {(Object.keys(VEHICLE_CLASSES) as VehicleClass[]).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={k === draft.cls} className="d-method" onClick={() => update({ cls: k })}>
                <span>{VEHICLE_CLASSES[k]}</span>
                {k === draft.cls && <CheckIcon size={18} />}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="field">
          <span className="label">RFID tag number</span>
          <input
            className="input"
            inputMode="numeric"
            value={draft.tag}
            aria-invalid={tagState === 'taken'}
            aria-describedby="tag-hint tag-state"
            onChange={(e) => update({ tag: e.target.value })}
          />
          <span id="tag-hint" className="hint">
            12 digits, printed on the sticker inside your windscreen.
          </span>
        </label>
        <div id="tag-state" aria-live="polite">
          {tagState === 'ok' && <StatusText status="ok">Tag available</StatusText>}
          {tagState === 'taken' && <StatusText status="fault">This tag is already linked to another vehicle</StatusText>}
          {tagState === 'short' && <StatusText status="info">Keep typing – {12 - tagDigits.length} digits to go</StatusText>}
        </div>
        <button type="submit" className="btn btn--primary btn--xl btn--block" disabled={!plateOk || tagState !== 'ok'}>
          Continue to review
        </button>
        <Link to="/sign-up" className="btn btn--link" style={{ justifySelf: 'center' }}>
          Back to your details
        </Link>
      </form>
    </AuthLayout>
  );
}

export function SignUpReview() {
  const navigate = useNavigate();
  const { draft } = useSignUp();
  const { busy, run } = useBusy();
  const messages = [draft.prefs.receipts && 'Toll receipts', draft.prefs.low && 'Low-balance alerts', draft.prefs.news && 'Plaza news'].filter(Boolean);
  const rows: Array<[string, string]> = [
    ['Name', draft.name],
    ['Phone', '+233 24 ••• 4521 · verified'],
    ['Email', draft.email || '—'],
    ['Vehicle', draft.model],
    ['Class', VEHICLE_CLASSES[draft.cls]],
    ['RFID tag', draft.tag],
    ['Messages', messages.length ? messages.join(', ') : 'None']
  ];
  return (
    <AuthLayout headline="Check it once. Drive through every time.">
      <div className="d-stack d-form">
        <StepHead step={3} title="Review" />
        <section className="card card--pad d-stack" aria-label="Your details">
          <Plate number={draft.plate} size={24} prefix />
          <dl className="kv">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="callout callout--info">
          <InfoIcon size={18} style={{ flex: 'none' }} />
          <span>Your tag works at every lane as soon as you top up. Tolls are taken from your prepaid balance.</span>
        </div>
        <button
          type="button"
          className="btn btn--primary btn--xl btn--block"
          aria-busy={busy === 'create'}
          onClick={() => void run('create', () => navigate('/'), 900)}
        >
          {busy === 'create' ? (
            <>
              <Spinner size={20} /> Creating account…
            </>
          ) : (
            'Create account'
          )}
        </button>
        <Link to="/sign-up/vehicle" className="btn btn--link" style={{ justifySelf: 'center' }}>
          Edit vehicle
        </Link>
      </div>
    </AuthLayout>
  );
}
