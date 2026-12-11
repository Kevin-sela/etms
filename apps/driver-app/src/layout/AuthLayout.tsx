/**
 * Sign-in / sign-up frame: photo panel + form (same split as the admin A-07 sign in).
 * Phones: the photo becomes a short banner above the form.
 */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Logo, PhotoBackdrop } from '@etms/web-ui';

export function AuthLayout({ children, headline = 'Drive through. Pay without stopping.' }: { children: ReactNode; headline?: string }) {
  return (
    <div className="d-auth">
      <section className="d-auth__art">
        <PhotoBackdrop src="/images/toll-booth-lanes.jpg" alt="" position="50% 55%" />
        <Link to="/sign-in" className="d-auth__brand" aria-label="E-TMS sign in">
          <Logo size={48} raised />
          <strong>E-TMS</strong>
        </Link>
        <div className="d-auth__copy">
          <p className="display">{headline}</p>
          <span>Prepaid RFID tolls at Accra–Tema Plaza and every E-TMS lane.</span>
        </div>
      </section>
      <main className="d-auth__form">
        <div className="d-auth__inner fade-in">{children}</div>
      </main>
    </div>
  );
}

/** Three-step progress for sign-up. Current step = blue + number + label (never colour alone). */
export function Stepper({ step, labels }: { step: number; labels: string[] }) {
  return (
    <ol className="d-stepper" aria-label={`Step ${step} of ${labels.length}`}>
      {labels.map((l, i) => {
        const n = i + 1;
        const state = n < step ? 'done' : n === step ? 'current' : 'todo';
        return (
          <li key={l} className={`d-stepper__item is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="d-stepper__num">{state === 'done' ? '✓' : n}</span>
            <span className="d-stepper__label">{l}</span>
          </li>
        );
      })}
    </ol>
  );
}
