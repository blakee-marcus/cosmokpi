/**
 * GM Operating Cadence engine — pure, testable derivation of recurring actions.
 *
 * Source of truth: 00 Home/GM Operating Cadence.md (Action -> Owner -> Deadline -> Source).
 * This module turns that table into queryable structure and answers:
 *  - What is due today (by weekday)?
 *  - What is the weekly recurring set?
 *  - Which GMIT-specific commitments apply?
 *
 * No PII, no network, no browser APIs. Fully unit-tested in cadence.test.ts.
 */

export type CadenceFrequency =
  | 'daily'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'
  | 'weekly'
  | 'twice-monthly'
  | 'monthly'
  | 'quarterly'
  | 'annual';

export const WEEKDAY_KEYS: readonly CadenceFrequency[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

/** Maps a JS Date.getDay() (0=Sun..6=Sat) to a cadence frequency key. */
export function weekdayToFrequency(jsDay: number): CadenceFrequency {
  // 0 Sunday, 1 Monday, ... 6 Saturday
  const map: CadenceFrequency[] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ];
  return map[jsDay] ?? 'daily';
}

export type CadenceAction = {
  readonly action: string;
  readonly owner: string;
  readonly deadline: string;
  readonly source: string;
  /** When this action recurs. */
  readonly frequency: CadenceFrequency;
};

/**
 * The recurring cadence, encoded from GM Operating Cadence.md.
 * Each entry preserves the Action -> Owner -> Deadline -> Source shape exactly.
 */
export const CADENCE_ACTIONS: readonly CadenceAction[] = [
  // Daily
  {
    action: 'Opening priorities: staffing, games, reservations',
    owner: 'GM / MOD',
    deadline: 'Before open',
    source: 'General Manager (FIELD GUIDE)',
    frequency: 'daily',
  },
  {
    action: 'Guest/team health check: walk floor, check resets',
    owner: 'GM / MOD',
    deadline: 'Before open',
    source: 'Game Health (FIELD GUIDE)',
    frequency: 'daily',
  },
  {
    action: 'Reviews/SFR follow-up: new negatives, recovery needed',
    owner: 'GM',
    deadline: '10am',
    source: 'Guest & Team Health (FIELD GUIDE)',
    frequency: 'daily',
  },
  {
    action: 'Game/facility issues: active tickets, workarounds',
    owner: 'GM / TLs',
    deadline: 'Before peak',
    source: 'Game Health (FIELD GUIDE)',
    frequency: 'daily',
  },
  {
    action: 'Staffing + reservation outlook: next 48hrs',
    owner: 'GM / AMIT',
    deadline: '9am',
    source: 'Scheduling Theory',
    frequency: 'daily',
  },
  {
    action: 'Inbox / action-item sweep: GBTAG, G-Chat, email',
    owner: 'GM',
    deadline: '2pm',
    source: 'GBTAG (Mondays 10am CST)',
    frequency: 'daily',
  },
  {
    action: 'End-of-day follow-through: closes, next-day prep',
    owner: 'GM / MOD',
    deadline: 'Close',
    source: 'General Manager (FIELD GUIDE)',
    frequency: 'daily',
  },
  // Monday
  {
    action: 'Read GBTAG + complete TAG Accountability Sheet',
    owner: 'GM / AMIT',
    deadline: 'EOD Monday',
    source: 'GBTAG email (Mondays 10am CST)',
    frequency: 'monday',
  },
  {
    action: 'Schedule next week in Homebase (finalize by Wed)',
    owner: 'GM / AMIT',
    deadline: 'Wednesday',
    source: 'Scheduling Theory',
    frequency: 'monday',
  },
  {
    action: 'Payroll review: verify hours, approve',
    owner: 'GM',
    deadline: 'Monday',
    source: 'Expense Management (FIELD GUIDE)',
    frequency: 'monday',
  },
  {
    action: 'Weekly game walkthrough (all games)',
    owner: 'GM / TL',
    deadline: 'Monday',
    source: 'Game Health (FIELD GUIDE)',
    frequency: 'monday',
  },
  {
    action: 'Management huddle: priorities, risks, guests',
    owner: 'GM / AMIT / TLs',
    deadline: '9am',
    source: 'General Manager (FIELD GUIDE)',
    frequency: 'monday',
  },
  // Tuesday
  {
    action: 'Schedule review: confirm next week coverage',
    owner: 'GM / AMIT',
    deadline: 'EOD',
    source: 'Scheduling Theory',
    frequency: 'tuesday',
  },
  {
    action: 'NPS / guest feedback deep dive',
    owner: 'GM',
    deadline: 'EOD',
    source: 'Guest & Team Health (FIELD GUIDE)',
    frequency: 'tuesday',
  },
  {
    action: 'Hiring pipeline check: interviews, offers, needs',
    owner: 'GM / AMIT',
    deadline: 'EOD',
    source: 'Hiring (FIELD GUIDE)',
    frequency: 'tuesday',
  },
  // Wednesday
  {
    action: 'Schedule finalize in Homebase (post by Thu)',
    owner: 'GM / AMIT',
    deadline: 'Wednesday',
    source: 'Scheduling Theory',
    frequency: 'wednesday',
  },
  {
    action: 'Mid-week game health check',
    owner: 'TLs',
    deadline: 'Wednesday',
    source: 'Game Health (FIELD GUIDE)',
    frequency: 'wednesday',
  },
  {
    action: 'Coaching conversations / development check-ins',
    owner: 'GM / AMIT',
    deadline: 'Wednesday',
    source: 'Team Transitions, Performance, & Growth (FIELD GUIDE)',
    frequency: 'wednesday',
  },
  // Thursday
  {
    action: 'Peak prep: Friday-Sunday staffing, games, reservations',
    owner: 'GM / AMIT',
    deadline: 'Thursday',
    source: 'Scheduling Theory',
    frequency: 'thursday',
  },
  {
    action: 'Expense coding / Gold Mine review',
    owner: 'GM',
    deadline: 'Thursday',
    source: 'Expense Management (FIELD GUIDE)',
    frequency: 'thursday',
  },
  {
    action: 'Team communication: weekend notes, focus areas',
    owner: 'GM',
    deadline: 'Thursday',
    source: 'General Manager (FIELD GUIDE)',
    frequency: 'thursday',
  },
  // Friday
  {
    action: 'Peak readiness scan: Leadership, Team, Guests, Games, Staffing',
    owner: 'GM / MOD',
    deadline: 'Before open',
    source: 'General Manager (FIELD GUIDE)',
    frequency: 'friday',
  },
  {
    action: 'MOD briefing: reservations, accommodations, risks',
    owner: 'GM / MOD',
    deadline: 'Before open',
    source: 'General Manager (FIELD GUIDE)',
    frequency: 'friday',
  },
  {
    action: 'Strength of shift: content knowledge, resetters, breaks',
    owner: 'GM / AMIT',
    deadline: 'Before peak',
    source: 'Scheduling Theory',
    frequency: 'friday',
  },
  // Saturday
  {
    action: 'Active leadership presence on floor',
    owner: 'GM / MOD',
    deadline: 'All day',
    source: 'General Manager (FIELD GUIDE)',
    frequency: 'saturday',
  },
  {
    action: 'Real-time guest recovery',
    owner: 'GM / MOD',
    deadline: 'Immediate',
    source: 'Guest & Team Health (FIELD GUIDE)',
    frequency: 'saturday',
  },
  {
    action: 'Game issue triage',
    owner: 'TLs / GM',
    deadline: 'Immediate',
    source: 'Game Health (FIELD GUIDE)',
    frequency: 'saturday',
  },
  // Sunday
  {
    action: 'Active leadership presence on floor',
    owner: 'GM / MOD',
    deadline: 'All day',
    source: 'General Manager (FIELD GUIDE)',
    frequency: 'sunday',
  },
  {
    action: 'End-of-week game/facility notes for Monday walkthrough',
    owner: 'MOD',
    deadline: 'Close',
    source: 'Game Health (FIELD GUIDE)',
    frequency: 'sunday',
  },
  {
    action: 'Staffing debrief: callouts, overtime, adjustments',
    owner: 'GM / AMIT',
    deadline: 'Sunday night',
    source: 'Scheduling Theory',
    frequency: 'sunday',
  },
  // Weekly (recurring)
  {
    action: 'Management meeting: Guides, Guests, Games, Guardrails, Gold',
    owner: 'GM / AMIT / TLs',
    deadline: 'Weekly',
    source: 'Meetings (FIELD GUIDE)',
    frequency: 'weekly',
  },
  {
    action: 'KPI review: Revenue, Staffing, Replay, SFR, NPS',
    owner: 'GM',
    deadline: 'Weekly',
    source: 'Expense Management (FIELD GUIDE)',
    frequency: 'weekly',
  },
  {
    action: 'Product Care ticket review + new workarounds',
    owner: 'GM / TLs',
    deadline: 'Weekly',
    source: 'Game Health (FIELD GUIDE)',
    frequency: 'weekly',
  },
  {
    action: 'Training Passport updates (AMIT, team)',
    owner: 'GM / AMIT',
    deadline: 'Weekly',
    source: 'Team Transitions, Performance, & Growth (FIELD GUIDE)',
    frequency: 'weekly',
  },
  {
    action: 'GMIT: Monthly culture meeting with James Murrell',
    owner: 'GMIT',
    deadline: 'Monthly',
    source: 'GMIT Offer Letter',
    frequency: 'weekly',
  },
  // Twice monthly
  {
    action: 'Payroll submission',
    owner: 'GM',
    deadline: 'Per payroll calendar',
    source: 'Expense Management (FIELD GUIDE)',
    frequency: 'twice-monthly',
  },
  {
    action: 'Inventory audit (key supplies, game components)',
    owner: 'AMIT / TLs',
    deadline: '1st & 15th',
    source: 'Expense Management (FIELD GUIDE)',
    frequency: 'twice-monthly',
  },
  // Monthly
  {
    action: 'Full game walkthrough + documentation',
    owner: 'GM / TLs',
    deadline: 'Monthly',
    source: 'Game Health (FIELD GUIDE)',
    frequency: 'monthly',
  },
  {
    action: 'Team development review: pipeline, coaching needs',
    owner: 'GM / AMIT',
    deadline: 'Monthly',
    source: 'Team Transitions, Performance, & Growth (FIELD GUIDE)',
    frequency: 'monthly',
  },
  {
    action: 'Guest recovery theme analysis',
    owner: 'GM',
    deadline: 'Monthly',
    source: 'Guest & Team Health (FIELD GUIDE)',
    frequency: 'monthly',
  },
  {
    action: 'Expense variance review vs budget',
    owner: 'GM',
    deadline: 'Monthly',
    source: 'Expense Management (FIELD GUIDE)',
    frequency: 'monthly',
  },
  // Quarterly
  {
    action: 'Leadership pipeline assessment',
    owner: 'GM / Ops',
    deadline: 'Quarterly',
    source: 'Assistant Manager (FIELD GUIDE)',
    frequency: 'quarterly',
  },
  {
    action: 'Safety audit + drill',
    owner: 'GM / AMIT',
    deadline: 'Quarterly',
    source: 'HR, Safety, & Compliance (FIELD GUIDE)',
    frequency: 'quarterly',
  },
  {
    action: 'Strategic planning: staffing, KPIs, peak calendar',
    owner: 'GM / Ops',
    deadline: 'Quarterly',
    source: 'General Manager (FIELD GUIDE)',
    frequency: 'quarterly',
  },
  // Annual
  {
    action: 'Annual review prep',
    owner: 'GM',
    deadline: 'Annual',
    source: 'General Manager (FIELD GUIDE)',
    frequency: 'annual',
  },
  {
    action: 'Open enrollment (benefits)',
    owner: 'GM / HR',
    deadline: 'Annual',
    source: 'Expense Management (FIELD GUIDE)',
    frequency: 'annual',
  },
  {
    action: 'Holiday peak calendar lock',
    owner: 'GM / Ops',
    deadline: 'Sep',
    source: 'Scheduling Theory',
    frequency: 'annual',
  },
];

/**
 * Return the actions due for a given date.
 * Daily actions always apply. Weekday-specific actions apply on that weekday.
 * weekly/twice-monthly/monthly/quarterly/annual actions are NOT auto-expanded by day
 * (they recur on their own cadence); callers surface them in their own sections.
 */
export function getActionsForDate(date: Date): CadenceAction[] {
  const frequency = weekdayToFrequency(date.getDay());
  return CADENCE_ACTIONS.filter(
    (action) => action.frequency === 'daily' || action.frequency === frequency,
  );
}

/** Actions that recur on a fixed weekday (excludes daily + non-day-based frequencies). */
export function getWeekdayActions(frequency: CadenceFrequency): CadenceAction[] {
  if (frequency === 'daily') return [];
  return CADENCE_ACTIONS.filter((action) => action.frequency === frequency);
}

/** All non-daily recurring actions (weekly, monthly, quarterly, annual). */
export function getRecurringActions(): CadenceAction[] {
  return CADENCE_ACTIONS.filter(
    (action) =>
      action.frequency !== 'daily' &&
      !WEEKDAY_KEYS.includes(action.frequency),
  );
}

/** Human-readable label for a cadence frequency. */
export function frequencyLabel(frequency: CadenceFrequency): string {
  switch (frequency) {
    case 'daily':
      return 'Daily';
    case 'weekly':
      return 'Weekly';
    case 'twice-monthly':
      return 'Twice Monthly';
    case 'monthly':
      return 'Monthly';
    case 'quarterly':
      return 'Quarterly';
    case 'annual':
      return 'Annual';
    default:
      return frequency.charAt(0).toUpperCase() + frequency.slice(1);
  }
}
