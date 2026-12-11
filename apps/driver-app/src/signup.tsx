/**
 * Sign-up draft shared by the three steps (A-03 → WF-01 → WF-01b). Kept in memory only.
 * TODO(api): POST /drivers/register with the OTP-verified session on "Create account".
 */
import { createContext, useContext, useState, type ReactNode } from 'react';
import type { VehicleClass } from '@etms/shared';

export interface SignUpDraft {
  name: string;
  email: string;
  prefs: Record<'receipts' | 'low' | 'news', boolean>;
  plate: string;
  model: string;
  cls: VehicleClass;
  tag: string;
}

const initial: SignUpDraft = {
  name: 'Ama Owusu',
  email: 'ama.owusu@example.com',
  prefs: { receipts: true, low: true, news: false },
  plate: 'GR 4521-22',
  model: 'Toyota Corolla',
  cls: 'CLASS_1',
  tag: '0042 7781 5532'
};

const Ctx = createContext<{ draft: SignUpDraft; update: (patch: Partial<SignUpDraft>) => void }>({ draft: initial, update: () => undefined });

export function SignUpProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState(initial);
  return <Ctx.Provider value={{ draft, update: (patch) => setDraft((d) => ({ ...d, ...patch })) }}>{children}</Ctx.Provider>;
}

export function useSignUp() {
  return useContext(Ctx);
}
