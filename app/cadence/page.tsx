'use client';

import {
  CADENCE_ACTIONS,
  frequencyLabel,
  getWeekdayActions,
  getRecurringActions,
  WEEKDAY_KEYS,
  type CadenceFrequency,
} from '@/lib/gmit/cadence';

const WEEKDAY_LABELS: { key: CadenceFrequency; label: string }[] = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' },
];

function ActionRow({ action }: { action: (typeof CADENCE_ACTIONS)[number] }) {
  return (
    <li className='flex items-start gap-3 rounded-2xl bg-graySoft/60 px-4 py-3'>
      <span className='mt-1 size-2 shrink-0 rounded-full bg-primary-web-red' />
      <div className='min-w-0'>
        <p className='text-sm font-bold leading-snug'>{action.action}</p>
        <p className='text-xs text-ink-soft'>
          {action.owner} · {action.deadline} ·{' '}
          <span className='italic'>{action.source}</span>
        </p>
      </div>
    </li>
  );
}

export default function CadencePage() {
  const recurring = getRecurringActions();

  return (
    <main
      id='main-content'
      className='min-h-[calc(100dvh-82px)] bg-off-white px-5 py-8 text-cosmo-black sm:px-8 lg:px-14'>
      <div className='mx-auto w-full max-w-5xl space-y-10'>
        <header className='flex flex-col gap-3'>
          <span className='font-tag text-sm font-black uppercase tracking-wide text-primary-web-red'>
            GM Operating Cadence
          </span>
          <h1 className='font-heading text-3xl font-black tracking-tight sm:text-4xl'>
            The GM&rsquo;s week, by the book
          </h1>
          <p className='max-w-2xl text-ink-soft'>
            Encoded directly from your vault&rsquo;s GM Operating Cadence doc — every row keeps
            the Action → Owner → Deadline → Source shape. Use this to self-audit: what did I
            actually do this week vs. what the cadence expects?
          </p>
        </header>

        {/* Weekly grid */}
        <section aria-label='Weekly cadence' className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {WEEKDAY_LABELS.map(({ key, label }) => {
            const actions = getWeekdayActions(key);
            if (actions.length === 0) return null;
            return (
              <article
                key={key}
                className='flex flex-col gap-2 rounded-3xl border-2 border-cosmo-black/10 bg-cosmo-white p-5 shadow-[3px_4px_0px_0px_rgba(0,0,0,0.08)]'>
                <h2 className='font-heading text-lg font-black'>{label}</h2>
                <ul className='space-y-2'>
                  {actions.map((action, index) => (
                    <ActionRow key={`${action.action}-${index}`} action={action} />
                  ))}
                </ul>
              </article>
            );
          })}
        </section>

        {/* Recurring */}
        <section
          aria-label='Recurring cadence'
          className='rounded-3xl border-2 border-cosmo-black/10 bg-cosmo-white p-6 shadow-[3px_4px_0px_0px_rgba(0,0,0,0.08)]'>
          <h2 className='mb-4 font-heading text-2xl font-black'>Recurring (weekly → annual)</h2>
          <ul className='grid gap-3 sm:grid-cols-2'>
            {recurring.map((action, index) => (
              <li
                key={`${action.action}-${index}`}
                className='flex items-start gap-3 rounded-2xl bg-graySoft/60 px-4 py-3'>
                <span className='mt-0.5 shrink-0 rounded-full bg-cosmo-black/10 px-2 py-0.5 text-[10px] font-bold uppercase'>
                  {frequencyLabel(action.frequency)}
                </span>
                <div className='min-w-0'>
                  <p className='text-sm font-bold leading-snug'>{action.action}</p>
                  <p className='text-xs text-ink-soft'>
                    {action.owner} · {action.deadline}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
