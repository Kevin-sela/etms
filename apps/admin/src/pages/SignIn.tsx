/**
 * A-07 Staff sign in (admin + attendant, 2-step). ACCESS · NFR-03.
 * Design: designs/v2/Staff sign in (admin + attendant, 2-step).png
 * Step 1: email/badge + password. Step 2 (always for admins): 6-digit authenticator code.
 * Photo: designs/IMAGE-CREDITS.md. TODO(api): POST /auth/login {identifier, password} → {challenge}, then {challenge, totp}.
 * Lockout copy must match docs/ACCESS.md §1 (5 attempts → 15 min).
 */
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeftIcon, Logo, PhotoBackdrop } from '@etms/web-ui';

type Role = 'ADMIN' | 'ATTENDANT';
const DEMO_PASSWORD = 'Demo123!';
const DEMO_CODE = '123456';
const DEMO_IDENTIFIERS: Record<Role, string> = {
  ADMIN: 'esi.mensah@etms.gov.gh',
  ATTENDANT: 'B-1047'
};

export function SignIn() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('ADMIN');
  const [step, setStep] = useState<1 | 2>(1);
  const [id, setId] = useState(DEMO_IDENTIFIERS.ADMIN);
  const [pw, setPw] = useState('');
  const [code, setCode] = useState<string[]>(Array(6).fill(''));
  const [error, setError] = useState<string | null>(null);
  const boxes = useRef<Array<HTMLInputElement | null>>([]);

  const submit1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (id.trim() !== DEMO_IDENTIFIERS[role] || pw !== DEMO_PASSWORD) {
      return setError(`Use the ${role === 'ADMIN' ? 'admin email' : 'attendant badge'} and demo password shown below.`);
    }
    setError(null);
    setStep(2);
  };
  const submit2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.join('') !== DEMO_CODE) return setError(`Use the demo authenticator code ${DEMO_CODE}.`);
    navigate('/lanes');
  };

  return (
    <div className="auth">
      <section className="auth__art" aria-hidden="true">
        <PhotoBackdrop src="/images/toll-plaza-dusk.jpg" position="40% 50%" />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14 }}>
          <Logo size={56} raised />
          <strong style={{ fontFamily: 'var(--font-display)', fontSize: 26 }}>E-TMS</strong>
        </div>
        <div style={{ position: 'relative', marginTop: 'auto', display: 'grid', gap: 16 }}>
          <p className="display" style={{ fontSize: 56, lineHeight: 1.08, color: '#fff' }}>
            Every lane, every cedi, in one place.
          </p>
          <p style={{ fontSize: 20, color: 'var(--n-200)', maxWidth: 560 }}>Staff console for toll attendants and system administrators at Accra–Tema Plaza.</p>
        </div>
      </section>

      <div className="auth__form">
        <div style={{ width: 'min(600px, 100%)', display: 'grid', gap: 24 }}>
          {step === 1 ? (
            <form onSubmit={submit1} style={{ display: 'grid', gap: 22 }} noValidate>
              <div>
                <h1 className="display" style={{ fontSize: 44 }}>
                  Staff sign in
                </h1>
                <p className="muted" style={{ fontSize: 19 }}>
                  Use your work email or badge number.
                </p>
              </div>
              <div className="segmented" role="group" aria-label="I am signing in as" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                {(
                  [
                    ['ADMIN', 'Administrator'],
                    ['ATTENDANT', 'Toll attendant']
                  ] as const
                ).map(([r, label]) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={role === r}
                    onClick={() => {
                      setRole(r);
                      setId(DEMO_IDENTIFIERS[r]);
                      setPw('');
                      setError(null);
                    }}
                    style={{ minHeight: 56, fontSize: 17 }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="callout callout--soft a-demo-credentials" aria-label="Demo credentials">
                <strong>Demo access</strong>
                <span>Admin: esi.mensah@etms.gov.gh</span>
                <span>Toll attendant: B-1047</span>
                <span>Demo password for both: {DEMO_PASSWORD}</span>
              </div>
              <label className="field">
                <span className="label">{role === 'ADMIN' ? 'Work email' : 'Badge number'}</span>
                <input
                  className="input"
                  style={{ minHeight: 60, fontSize: 18 }}
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  autoComplete="username"
                  inputMode={role === 'ADMIN' ? 'email' : 'text'}
                  placeholder={role === 'ADMIN' ? 'name@etms.gov.gh' : 'B-1047'}
                />
              </label>
              <label className="field">
                <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="label">Password</span>
                  <a href="#forgot" className="btn btn--link">
                    Forgot?
                  </a>
                </span>
                <input
                  className="input"
                  style={{ minHeight: 60, fontSize: 18 }}
                  type="password"
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  autoComplete="current-password"
                  aria-describedby={error ? 'signin-error' : undefined}
                />
              </label>
              {error && (
                <p id="signin-error" role="alert" className="callout callout--fault">
                  {error}
                </p>
              )}
              <button type="submit" className="btn btn--primary btn--xl btn--block">
                Continue
              </button>
            </form>
          ) : (
            <form onSubmit={submit2} style={{ display: 'grid', gap: 22 }} noValidate>
              <button type="button" className="btn btn--ghost" style={{ justifySelf: 'start', padding: '0 8px' }} onClick={() => setStep(1)}>
                <ChevronLeftIcon size={20} /> Back
              </button>
              <div>
                <h1 className="display" style={{ fontSize: 44 }}>
                  Two-step check
                </h1>
                <p className="muted" style={{ fontSize: 19 }}>
                  Verify your {role === 'ADMIN' ? 'administrator' : 'attendant'} demo sign-in.
                </p>
              </div>
              <div className="callout callout--soft a-demo-code" aria-label="Demo authenticator code">
                <div>
                  <strong>Demo authenticator code</strong>
                  <span className="a-demo-code__digits">{DEMO_CODE}</span>
                </div>
                <button type="button" className="btn btn--outline" onClick={() => setCode([...DEMO_CODE])}>
                  Fill code
                </button>
              </div>
              <fieldset className="otp" style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className="sr-only">Authenticator code</legend>
                {code.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      boxes.current[i] = el;
                    }}
                    aria-label={`Digit ${i + 1}`}
                    inputMode="numeric"
                    autoComplete={i === 0 ? 'one-time-code' : 'off'}
                    maxLength={1}
                    value={d}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '').slice(-1);
                      setCode((c) => c.map((x, j) => (j === i ? v : x)));
                      if (v && i < 5) boxes.current[i + 1]?.focus();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace' && !d && i > 0) boxes.current[i - 1]?.focus();
                    }}
                  />
                ))}
              </fieldset>
              <label className="check">
                <input type="checkbox" /> Trust this device for 12 hours
              </label>
              {error && (
                <p role="alert" className="callout callout--fault">
                  {error}
                </p>
              )}
              <button type="submit" className="btn btn--primary btn--xl btn--block">
                Verify and sign in
              </button>
            </form>
          )}
          <hr style={{ border: 0, borderTop: '1px solid var(--n-200)', margin: 0 }} />
          <p className="muted">Sign-ins are logged with device and location. Five failed attempts lock the account for 15 minutes.</p>
        </div>
      </div>
    </div>
  );
}
