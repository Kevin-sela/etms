/**
 * A-01 Driver sign in (phone). ACCESS. Design: designs/v2/Driver sign in.png
 * Photo: public/images/toll-booth-lanes.jpg (designs/IMAGE-CREDITS.md).
 * TODO(api): POST /auth/otp {phone: "+233…"} then route to /sign-in/code.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatLocalPhone } from '@etms/shared';
import { FileIcon, Spinner, useBusy } from '@etms/web-ui';
import { AuthLayout } from '../layout/AuthLayout.tsx';

export function SignIn() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('24 123 4521');
  const { busy, run } = useBusy();
  const digits = phone.replace(/\D/g, '');
  const valid = digits.length === 9;
  return (
    <AuthLayout>
      <form
        className="d-stack d-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) void run('otp', () => navigate(`/sign-in/code?phone=${digits}`), 700);
        }}
      >
        <div>
          <h1 className="display d-auth__title">Sign in</h1>
          <p className="muted d-auth__lead">Use the phone number linked to your E-TMS account.</p>
        </div>
        <label className="field">
          <span className="label">Phone number</span>
          <span className="d-phone">
            <span className="d-phone__cc">+233</span>
            <input
              className="input"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={phone}
              onChange={(e) => setPhone(formatLocalPhone(e.target.value))}
              placeholder="24 123 4567"
              aria-describedby="phone-hint"
            />
          </span>
          <span id="phone-hint" className="hint">
            We'll text you a 6-digit code. No password needed.
          </span>
        </label>
        <button type="submit" className="btn btn--primary btn--xl btn--block" disabled={!valid} aria-busy={busy === 'otp'}>
          {busy === 'otp' ? (
            <>
              <Spinner size={20} /> Sending code…
            </>
          ) : (
            'Send code'
          )}
        </button>
        <div className="d-or" role="separator">
          <span>or</span>
        </div>
        <Link to="/notice/EX-2026-00931" className="btn btn--lg btn--block">
          <FileIcon size={20} /> Pay a toll notice without an account
        </Link>
        <p className="muted" style={{ textAlign: 'center' }}>
          New to E-TMS?{' '}
          <Link to="/sign-up" className="btn btn--link">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
