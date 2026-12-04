'use client';
import { useMemo, useState } from 'react';
import { COSTS_LAST_VERIFIED, MPRE, STATE_COSTS, calculate, hasEarlyOption, lateTiers, money, span, type Applicant, type Inputs } from '@/lib/barExamCosts';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const APPLICANTS: [Applicant, string][] = [['first', 'First-time taker (law student or graduate)'], ['repeater', 'Repeat taker'], ['attorney', 'Attorney licensed in another state']];
const TIER_LABEL = { timely: 'By the first (timely) deadline', late1: 'Late filing', late2: 'Late filing, final period' } as const;
const field = 'mt-1 block w-full min-h-11 rounded-xl border border-line bg-white px-3 text-base text-copy';
const label = 'block font-display text-sm font-bold text-navy';

export function TotalCostCalculator() {
  const [input, setInput] = useState<Inputs>({ state: 'CA', applicant: 'first', filing: 'timely', early: false, laptop: true, mpre: 1, month: 6, payment: 'ach' });
  const s = STATE_COSTS.find((x) => x.abbr === input.state) ?? STATE_COSTS[0];
  const tiers = lateTiers(s);
  const early = hasEarlyOption(s, input.applicant);
  const result = useMemo(() => calculate({ ...input, early: early && input.early, filing: tiers.includes(input.filing) ? input.filing : 'timely' }), [input, early, tiers]);
  const set = <K extends keyof Inputs>(key: K, value: Inputs[K]) => setInput((cur) => ({ ...cur, [key]: value }));
  const monthMatters = !!s.firstLicense && 'byMonth' in s.firstLicense && new Set(s.firstLicense.byMonth).size > 1;

  return (
    <section className="lg-calc not-prose my-8 rounded-3xl bg-cream p-5 ring-1 ring-navy/10 sm:p-7" aria-labelledby="calc-h" data-testid="total-cost-calculator">
      <h3 id="calc-h" className="font-display text-xl font-extrabold text-navy">Total Cost to Get Licensed</h3>
      <p className="mt-1 text-sm text-ink">Official fees only. Excludes bar prep, travel, and lodging. Not legal advice. Fees checked {COSTS_LAST_VERIFIED}.</p>
      <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        <label className={label}>State
          <select className={field} value={input.state} data-testid="calc-state" onChange={(e) => {
            const next = STATE_COSTS.find((x) => x.abbr === e.target.value);
            setInput((cur) => ({ ...cur, state: e.target.value, filing: 'timely', early: next?.abbr === 'TX' || next?.abbr === 'OH' || next?.abbr === 'GA' }));
          }}>
            {STATE_COSTS.map((x) => <option key={x.abbr} value={x.abbr}>{x.name}</option>)}
          </select>
        </label>
        <label className={label}>You are a
          <select className={field} value={input.applicant} data-testid="calc-applicant" onChange={(e) => set('applicant', e.target.value as Applicant)}>
            {APPLICANTS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
        <label className={label}>Filing
          <select className={field} value={tiers.includes(input.filing) ? input.filing : 'timely'} data-testid="calc-filing" disabled={tiers.length === 1} onChange={(e) => set('filing', e.target.value as Inputs['filing'])}>
            {tiers.map((t) => <option key={t} value={t}>{TIER_LABEL[t]}</option>)}
          </select>
          {s.late === 'unverified' ? <span className="mt-1 block text-xs font-normal text-ink">{s.name} lists late deadlines, but we could not verify the late fee amount.</span> : null}
          {s.late === 'none' ? <span className="mt-1 block text-xs font-normal text-ink">No late filing period is listed for {s.name}.</span> : null}
        </label>
        <label className={label}>Admission month (for the first license fee)
          <select className={field} value={input.month} data-testid="calc-month" disabled={!monthMatters} onChange={(e) => set('month', Number(e.target.value))}>
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
        </label>
        <label className={label}>MPRE sittings to pay for
          <select className={field} value={input.mpre} data-testid="calc-mpre" onChange={(e) => set('mpre', Number(e.target.value))}>
            {[0, 1, 2, 3].map((n) => <option key={n} value={n}>{n === 0 ? '0 (already passed)' : `${n} at ${money(MPRE.fee)} each`}</option>)}
          </select>
        </label>
        <label className={label}>Payment method
          <select className={field} value={input.payment} data-testid="calc-payment" onChange={(e) => set('payment', e.target.value as Inputs['payment'])}>
            <option value="ach">ACH or eCheck</option>
            <option value="card">Credit or debit card</option>
          </select>
        </label>
        <div className="flex flex-col gap-3 sm:col-span-2">
          <label className="flex items-start gap-3 text-sm text-copy">
            <input type="checkbox" className="mt-1 h-5 w-5" checked={input.laptop} data-testid="calc-laptop" onChange={(e) => set('laptop', e.target.checked)} />
            <span>I will type the exam on a laptop</span>
          </label>
          {early ? (
            <label className="flex items-start gap-3 text-sm text-copy">
              <input type="checkbox" className="mt-1 h-5 w-5" checked={input.early} data-testid="calc-early" onChange={(e) => set('early', e.target.checked)} />
              <span>{s.earlyLabel}</span>
            </label>
          ) : null}
        </div>
      </form>
      <div className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-navy/10" aria-live="polite">
        <p className="font-display text-sm font-bold uppercase tracking-wide text-ink">Known official fees in {s.name}</p>
        <p className="font-display text-3xl font-extrabold text-navy" data-testid="calc-total">{span(result.low, result.high)}</p>
        <table className="mt-4 w-full text-left text-sm" data-testid="calc-rows">
          <thead><tr className="border-b border-line"><th className="py-2 pr-3 font-semibold">Fee</th><th className="py-2 text-right font-semibold">Amount</th></tr></thead>
          <tbody>
            {result.rows.map((r) => (
              <tr key={r.label} className="border-b border-line/60 align-top">
                <td className="py-2 pr-3">
                  <span className="font-semibold text-copy">{r.label}</span>
                  {r.note ? <span className="block text-xs text-ink">{r.note}</span> : null}
                  {r.source ? <a className="block text-xs font-semibold text-purple" href={r.source.url} {...(r.source.url.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>Source: {r.source.label}</a> : null}
                </td>
                <td className={`py-2 text-right font-semibold ${r.low === null ? 'text-pink' : 'text-copy'}`}>{span(r.low, r.high)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {result.unverified.length ? (
          <p className="mt-3 text-sm text-ink" data-testid="calc-unverified">Not counted because we could not verify an amount: {result.unverified.join(', ')}. Confirm with the {s.name} board before you budget.</p>
        ) : null}
        <p className="mt-3 text-sm"><a className="font-semibold text-purple" href={`/resources/post-bar-licensing-tracker/${s.trackerSlug}/`}>{s.name} post-bar licensing tracker</a></p>
      </div>
    </section>
  );
}
