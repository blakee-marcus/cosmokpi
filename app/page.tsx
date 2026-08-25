'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import {
  G_DEFINITIONS,
  G_KEYS,
  GMIT_COMMITMENTS,
  GMIT_MILESTONES,
} from '@/lib/gmit/domain';
import {
  formatMetricValue,
  getMetricStatus,
  groupKpisByG,
  statusLabel,
} from '@/lib/gmit/kpis';
import {
  frequencyLabel,
  getActionsForDate,
  getRecurringActions,
} from '@/lib/gmit/cadence';

const STATUS_STYLES: Record<string, string> = {
  onTrack: 'bg-[var(--color-glow-in-the-dark)] text-kpi-green border-kpi-green/50',
  watch: 'bg-[var(--color-super-moon)] text-[var(--color-spice-market)] border-kpi-yellow/70',
  needsFocus: 'bg-[var(--color-millenial-pink)] text-kpi-red border-kpi-red/50',
  unknown: 'bg-graySoft text-ink-soft border-cosmo-black/10',
};

const G_ACCENT: Record<string, string> = {
  guides: 'border-l-primary-web-red',
  guests: 'border-l-kpi-blue',
  games: 'border-l-kpi-green',
  guardrails: 'border-l-kpi-yellow',
  gold: 'border-l-berry',
};

export default function CommandCenter() {
  const [today, setToday] = useState<Date>(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setToday(new Date()), 60_000);
    return () => clearInterval(interval);
  }, []);

  const todayActions = getActionsForDate(today);
  const recurring = getRecurringActions();
  const grouped = groupKpisByG();

  return (
    <main
      id='main-content'
      className='min-h-[calc(100dvh-82px)] bg-off-white px-5 py-8 text-cosmo-black sm:px-8 lg:px-14'>
      <div className='mx-auto w-full max-w-7xl space-y-10'>
        {/* Header */}
        <header className='flex flex-col gap-3'>
          <span className='font-tag text-sm font-black uppercase tracking-wide text-primary-web-red'>
            GMIT Command Center
          </span>
          <h1 className='font-heading text-3xl font-black tracking-tight sm:text-4xl'>
            The five things a GM owns
          </h1>
          <p className='max-w-2xl text-ink-soft'>
            Guides, Guests, Games, Guardrails, Gold. This view is wired directly to your
            Obsidian vault&rsquo;s GM Operating Cadence and Store KPIs docs — every card and
            target below is vault-sourced, not invented.
          </p>
        </header>

        {/* 5 Gs */}
        <section aria-label='The five Gs' className='grid gap-4 sm:grid-cols-2 lg:grid-cols-5'>
          {G_KEYS.map((key) => {
            const def = G_DEFINITIONS[key];
            const metrics = grouped[key];
            const setCount = metrics.filter((m) => m.current !== null).length;
            return (
              <article
                key={key}
                className={`flex flex-col gap-3 rounded-3xl border-2 border-cosmo-black/10 border-l-[6px] ${G_ACCENT[key]} bg-cosmo-white p-5 shadow-[3px_4px_0px_0px_rgba(0,0,0,0.08)]`}>
                <div>
                  <p className='font-tag text-[10px] font-semibold uppercase tracking-widest text-ink-soft'>
                    {def.shortLabel}
                  </p>
                  <h2 className='font-heading text-xl font-black leading-tight'>{def.label}</h2>
                </div>
                <p className='text-sm text-ink-soft'>{def.question}</p>
                <p className='mt-auto text-xs text-ink-soft'>{def.description}</p>
                <Link
                  href='/cadence'
                  className='text-xs font-bold text-primary-web-red underline-offset-2 hover:underline'>
                  {setCount > 0 ? `${setCount} metric(s) set` : 'Set targets in vault'} →
                </Link>
              </article>
            );
          })}
        </section>

        {/* Today + Store KPIs */}
        <div className='grid gap-8 lg:grid-cols-[1.1fr_1fr]'>
          {/* Today's cadence */}
          <section aria-label="Today's cadence" className='rounded-3xl border-2 border-cosmo-black/10 bg-cosmo-white p-6 shadow-[3px_4px_0px_0px_rgba(0,0,0,0.08)]'>
            <div className='mb-4 flex items-baseline justify-between'>
              <h2 className='font-heading text-2xl font-black'>Today&rsquo;s cadence</h2>
              <span className='text-sm font-bold text-ink-soft'>
                {today.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </span>
            </div>
            <ul className='space-y-2'>
              {todayActions.map((action, index) => (
                <li
                  key={`${action.action}-${index}`}
                  className='flex items-start gap-3 rounded-2xl bg-graySoft/60 px-4 py-3'>
                  <span className='mt-1 size-2 shrink-0 rounded-full bg-primary-web-red' />
                  <div className='min-w-0'>
                    <p className='text-sm font-bold leading-snug'>{action.action}</p>
                    <p className='text-xs text-ink-soft'>
                      {action.owner} · {action.deadline}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <Link
              href='/cadence'
              className='mt-4 inline-block text-sm font-bold text-primary-web-red underline-offset-2 hover:underline'>
              View full operating cadence →
            </Link>
          </section>

          {/* Store KPI snapshot */}
          <section aria-label='Store KPI snapshot' className='rounded-3xl border-2 border-cosmo-black/10 bg-cosmo-white p-6 shadow-[3px_4px_0px_0px_rgba(0,0,0,0.08)]'>
            <h2 className='mb-4 font-heading text-2xl font-black'>Store KPI snapshot</h2>
            <div className='space-y-4'>
              {G_KEYS.map((key) => {
                const def = G_DEFINITIONS[key];
                const metrics = grouped[key].filter((m) => m.target !== null || m.current !== null);
                if (metrics.length === 0) return null;
                return (
                  <div key={key}>
                    <p className='mb-1 font-tag text-[10px] font-semibold uppercase tracking-widest text-ink-soft'>
                      {def.label}
                    </p>
                    <ul className='space-y-1.5'>
                      {metrics.map((metric) => {
                        const status = getMetricStatus(metric);
                        return (
                          <li key={metric.key} className='flex items-center justify-between gap-3'>
                            <span className='truncate text-sm'>{metric.label}</span>
                            <span className='flex items-center gap-2'>
                              <span className='font-bold tabular-nums'>
                                {formatMetricValue(metric)}
                              </span>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLES[status]}`}>
                                {statusLabel(status)}
                              </span>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
            <p className='mt-4 text-xs text-ink-soft'>
              Targets are vault-defined; current values are blank until you verify them from
              live systems.
            </p>
          </section>
        </div>

        {/* GMIT commitments + recurring */}
        <div className='grid gap-8 lg:grid-cols-[1fr_1.4fr]'>
          <section aria-label='GMIT commitments' className='rounded-3xl border-2 border-cosmo-black/10 bg-cosmo-white p-6 shadow-[3px_4px_0px_0px_rgba(0,0,0,0.08)]'>
            <h2 className='mb-4 font-heading text-2xl font-black'>Your GMIT commitments</h2>
            <ul className='space-y-3'>
              {GMIT_COMMITMENTS.map((commitment) => (
                <li key={commitment.key}>
                  <p className='text-sm font-bold'>{commitment.label}</p>
                  <p className='text-xs text-ink-soft'>{commitment.detail}</p>
                </li>
              ))}
            </ul>
            <div className='mt-4 border-t border-cosmo-black/10 pt-4'>
              <p className='mb-2 font-tag text-[10px] font-semibold uppercase tracking-widest text-ink-soft'>
                Key dates
              </p>
              <ul className='space-y-1.5'>
                {GMIT_MILESTONES.map((milestone) => (
                  <li key={milestone.key} className='flex items-center justify-between text-sm'>
                    <span>{milestone.label}</span>
                    <span className='font-bold tabular-nums'>{milestone.date}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-label='Recurring actions' className='rounded-3xl border-2 border-cosmo-black/10 bg-cosmo-white p-6 shadow-[3px_4px_0px_0px_rgba(0,0,0,0.08)]'>
            <h2 className='mb-4 font-heading text-2xl font-black'>Recurring this period</h2>
            <ul className='grid gap-2 sm:grid-cols-2'>
              {recurring.map((action, index) => (
                <li
                  key={`${action.action}-${index}`}
                  className='flex items-start gap-3 rounded-2xl bg-graySoft/60 px-4 py-3'>
                  <span className='mt-0.5 rounded-full bg-cosmo-black/10 px-2 py-0.5 text-[10px] font-bold uppercase'>
                    {frequencyLabel(action.frequency)}
                  </span>
                  <div className='min-w-0'>
                    <p className='text-sm font-bold leading-snug'>{action.action}</p>
                    <p className='text-xs text-ink-soft'>{action.owner}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Guides KPI entry point */}
        <section aria-label='Guides KPI data' className='rounded-3xl border-2 border-primary-web-red/30 bg-primary-web-red/[0.04] p-6'>
          <div className='flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center'>
            <div>
              <h2 className='font-heading text-xl font-black'>Guide-level KPIs (the &ldquo;Guides&rdquo; G, in data)</h2>
              <p className='text-sm text-ink-soft'>
                Import weekly cOSmo FLTM CSV exports to review per-guide performance, coaching
                plans, and the Frontline Newsletter table.
              </p>
            </div>
            <Link
              href='/dashboard'
              className='shrink-0 rounded-3xl bg-primary-web-red px-5 py-3 font-bold text-cosmo-white shadow-[3px_4px_0px_0px_var(--cosmo-black)] transition active:translate-x-[3px] active:translate-y-[4px] active:shadow-none'>
              Open Guides KPIs →
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
