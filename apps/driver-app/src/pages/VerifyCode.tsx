/**
 * A-02 Verify phone code (OTP). ACCESS: 6 digits, 5 min, 5 tries. Design: designs/v2/Verify phone code.png
 * TODO(api): POST /auth/otp/verify {phone, code}; resend → POST /auth/otp. New number → /sign-up, else → /.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { maskPhone } from '@etms/shared';
import { ChevronLeftIcon, Spinner, useBusy } from '@etms/web-ui';
import { AuthLayout } from '../layout/AuthLayout.tsx';

const LEN = 6;
const DEMO_CODE = '482193';

export function VerifyCode() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const phone = params.get('phone') ?? '241234521';
  const [code, setCode] = useState<string[]>(Array(LEN).fill(''));
  const [left, setLeft] = useState(42);
  const [error, setError] = useState<string | null>(null);
  const boxes = useRef<Array<HTMLInputElement | null>>([]);
  const { busy, run } = useBusy();
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const full = code.join('');
  const remaining = LEN - full.length;

  const setFrom = (start: number, text: string) => {
    const digits = text
      .replace(/\D/g, '')
      .slice(0, LEN - start)
      .split('');
    if (!digits.length) return;
    setCode((c) => c.map((d, i) => (i >= start && i < start + digits.length ? digits[i - start]! : d)));
    boxes.current[Math.min(start + digits.length, LEN - 1)]?.focus();
  };

  return (
    <AuthLayout>
      <form
        className="d-stack d-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (full !== DEMO_CODE) return setError(`That code is not right. Use the demo code ${DEMO_CODE}.`);
          setError(null);
          void run('verify', () => navigate('/'), 700);
        }}
      >
        <Link to="/sign-in" className="btn btn--link" style={{ justifySelf: 'start' }}>
          <ChevronLeftIcon size={18} /> Change number
        </Link>
        <div>
          <h1 className="display d-auth__title">Enter the code</h1>
          <p className="muted d-auth__lead">
            Sent by SMS to <strong style={{ color: 'var(--n-900)' }}>{maskPhone(`0${phone}`)}</strong>.
          </p>
        </div>
        <div className="d-otp" role="group" aria-label={`Code, ${full.length} of ${LEN} digits entered`}>
          {code.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                boxes.current[i] = el;
              }}
              className="input"
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              aria-label={`Digit ${i + 1}`}
              aria-invalid={Boolean(error)}
              value={d}
              onChange={(e) => {
                const v = e.target.value;
                if (v.length > 1) return setFrom(i, v);
                setCode((c) => c.map((x, j) => (j === i ? v.replace(/\D/g, '') : x)));
                if (/\d/.test(v)) boxes.current[i + 1]?.focus();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !code[i]) boxes.current[i - 1]?.focus();
              }}
              onPaste={(e) => {
                e.preventDefault();
                setFrom(i, e.clipboardData.getData('text'));
              }}
            />
          ))}
        </div>
        <p className={error ? 'hint hint--error' : 'hint'} aria-live="polite" style={{ fontSize: 15, fontWeight: 600 }}>
          {error ?? (remaining > 0 ? `${remaining} digit${remaining === 1 ? '' : 's'} to go` : 'Code complete')}
        </p>
        <button type="submit" className="btn btn--primary btn--xl btn--block" disabled={full.length !== LEN} aria-busy={busy === 'verify'}>
          {busy === 'verify' ? (
            <>
              <Spinner size={20} /> Checking…
            </>
          ) : (
            'Verify and continue'
          )}
        </button>
        <div className="d-cardhead">
          {left > 0 ? (
            <span className="muted">
              Resend code in <strong style={{ color: 'var(--n-900)' }}>0:{String(left).padStart(2, '0')}</strong>
            </span>
          ) : (
            <button type="button" className="btn btn--link" onClick={() => setLeft(60)}>
              Resend code
            </button>
          )}
          <button type="button" className="btn btn--link" onClick={() => setFrom(0, DEMO_CODE)}>
            Use demo code
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
