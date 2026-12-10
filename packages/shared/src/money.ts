/**
 * Money helpers. Amounts travel as integer pesewas (1 GH₵ = 100 pesewas).
 * Never do arithmetic on cedi floats. See AGENTS.md §2.4.
 */
export type Pesewas = number & { readonly __brand: 'Pesewas' };

export function pesewas(n: number): Pesewas {
  if (!Number.isSafeInteger(n)) throw new RangeError(`Pesewas must be a safe integer, got ${n}`);
  return n as Pesewas;
}

/** Parse "6", "6.5", "6.50", "GH₵ 6.00" into pesewas without float maths. */
export function toPesewas(input: string | number): Pesewas {
  const s = String(input).replace(/GH₵|GHS|,|\s/gi, '');
  const m = /^(-)?(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) throw new RangeError(`Not a money amount: "${input}"`);
  const [, neg, whole, frac = ''] = m;
  const value = Number(whole) * 100 + Number(frac.padEnd(2, '0'));
  return pesewas(neg ? -value : value);
}

/** Format pesewas as "GH₵ 1,234.50" (Part 1 §6.2 money format). */
export function formatMoney(p: number, opts: { sign?: boolean } = {}): string {
  const neg = p < 0;
  const abs = Math.abs(p);
  const whole = Math.trunc(abs / 100).toLocaleString('en-GH');
  const frac = String(abs % 100).padStart(2, '0');
  const sign = neg ? '– ' : opts.sign && p > 0 ? '+ ' : '';
  return `${sign}GH₵ ${whole}.${frac}`;
}

/** Change to give for a cash payment; never negative. */
export function changeDue(received: Pesewas, due: Pesewas): Pesewas {
  return pesewas(Math.max(0, received - due));
}
