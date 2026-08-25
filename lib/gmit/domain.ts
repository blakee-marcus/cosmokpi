/**
 * GMIT domain model — pure types and constants.
 *
 * Every value here is derived from the Obsidian vault, not invented:
 *  - 5 Gs framework: 00 Home/GM Operating Cadence.md, 00 Home/Store KPIs & Dashboards.md
 *  - Store KPI targets: 00 Home/Store KPIs & Dashboards.md (Gold section)
 *  - GMIT commitments: 00 Home/GM Operating Cadence.md (GMIT-Specific Commitments)
 *
 * This file contains NO employee CSV data, no PII, and no network/browser APIs.
 * It is the vault-encoded source of truth for the GMIT Command Center.
 */

/** The five leadership ownership areas every TEG GM owns. */
export type GKey = 'guides' | 'guests' | 'games' | 'guardrails' | 'gold';

export const G_KEYS: readonly GKey[] = ['guides', 'guests', 'games', 'guardrails', 'gold'];

export type GDefinition = {
  readonly key: GKey;
  readonly label: string;
  readonly shortLabel: string;
  readonly question: string;
  readonly description: string;
  /** Vault source note (for the vault->code map). */
  readonly source: string;
};

/**
 * The 5 Gs as defined in the vault's GM Operating Cadence and Store KPIs docs.
 * Order matches TEG GM meeting cadence: Guides, Guests, Games, Guardrails, Gold.
 */
export const G_DEFINITIONS: Record<GKey, GDefinition> = {
  guides: {
    key: 'guides',
    label: 'Guides',
    shortLabel: 'People',
    question: 'Do I have the right people, trained and ready?',
    description:
      'Headcount, open roles, trainees in pipeline, certified guides per game, and availability gaps.',
    source: 'Store KPIs & Dashboards.md > Guides',
  },
  guests: {
    key: 'guests',
    label: 'Guests',
    shortLabel: 'Experience',
    question: 'Are guests leaving thrilled, and are we recovering the misses?',
    description:
      'Active guest recoveries, negative reviews, SFR completion rate, and notable accommodations.',
    source: 'Store KPIs & Dashboards.md > Guests; GM Operating Cadence.md > Reviews/SFR',
  },
  games: {
    key: 'games',
    label: 'Games',
    shortLabel: 'Product',
    question: 'Are the adventures healthy and guest-ready?',
    description:
      'Game health status, active tickets, approved workarounds, and last walkthrough per game.',
    source: 'Store KPIs & Dashboards.md > Games; Game Health (FIELD GUIDE)',
  },
  guardrails: {
    key: 'guardrails',
    label: 'Guardrails',
    shortLabel: 'Compliance',
    question: 'Are payroll, safety, and compliance current?',
    description:
      'Payroll, scheduling compliance, safety audit, expense coding, and HR/compliance items.',
    source: 'Store KPIs & Dashboards.md > Guardrails; HR, Safety, & Compliance (FIELD GUIDE)',
  },
  gold: {
    key: 'gold',
    label: 'Gold',
    shortLabel: 'Business',
    question: 'Are we hitting the business numbers?',
    description:
      'Revenue vs budget, staffing efficiency (labor %), and the guest-experience KPIs that drive repeat business.',
    source: 'Store KPIs & Dashboards.md > Gold / Business Performance',
  },
};

/** A single tracked metric under one of the Gs. */
export type GMetric = {
  readonly g: GKey;
  readonly key: string;
  readonly label: string;
  /** Current value entered by the GM; null until verified from live systems. */
  readonly current: number | null;
  /** Target the vault defines, or null if the vault has no target for it. */
  readonly target: number | null;
  readonly unit: 'percent' | 'currency' | 'count';
  readonly notes?: string;
};

/**
 * Store KPIs derived from Store KPIs & Dashboards.md.
 * Targets come straight from the vault Gold/Guests sections; null means "verify from live system".
 */
export const STORE_KPIS: readonly GMetric[] = [
  // Gold / Business Performance
  {
    g: 'gold',
    key: 'revenueMtd',
    label: 'Revenue (MTD)',
    current: null,
    target: null,
    unit: 'currency',
    notes: 'From Gold Mine. Target set per store budget.',
  },
  {
    g: 'gold',
    key: 'staffingEfficiency',
    label: 'Staffing Efficiency (Labor %)',
    current: null,
    target: null,
    unit: 'percent',
    notes: 'Labor % vs budget. Source: Gold Mine / Expense Management.',
  },
  {
    g: 'guests',
    key: 'replayRate',
    label: 'Replay Rate',
    current: null,
    target: null,
    unit: 'percent',
    notes: 'Also a cOSmo Guide KPI. Cross-referenced with Guides data.',
  },
  {
    g: 'guests',
    key: 'sfr',
    label: 'SFR (Survey Feedback Rate)',
    current: null,
    target: null,
    unit: 'percent',
    notes: 'Survey Feedback Rate. Source: Guest & Team Health.',
  },
  {
    g: 'guests',
    key: 'nps',
    label: 'NPS',
    current: null,
    target: null,
    unit: 'count',
    notes: 'Net Promoter Score. Source: NPS Dashboard.',
  },
  {
    g: 'guests',
    key: 'googleRating',
    label: 'Google Rating',
    current: null,
    target: null,
    unit: 'count',
    notes: 'Source: Google Business Manager.',
  },
  // Guides
  {
    g: 'guides',
    key: 'headcount',
    label: 'Total Headcount',
    current: null,
    target: null,
    unit: 'count',
  },
  {
    g: 'guides',
    key: 'openPositions',
    label: 'Open Positions',
    current: null,
    target: 0,
    unit: 'count',
    notes: 'Vault target: 0.',
  },
  {
    g: 'guides',
    key: 'trainees',
    label: 'Trainees in Pipeline',
    current: null,
    target: null,
    unit: 'count',
  },
  // Guests
  {
    g: 'guests',
    key: 'activeRecoveries',
    label: 'Active Guest Recoveries',
    current: null,
    target: 0,
    unit: 'count',
    notes: 'Vault target: 0 active recoveries outstanding.',
  },
  {
    g: 'guests',
    key: 'negativeReviews',
    label: 'Negative Reviews This Week',
    current: null,
    target: 0,
    unit: 'count',
    notes: 'Vault target: 0.',
  },
  // Guardrails
  {
    g: 'guardrails',
    key: 'payrollCurrent',
    label: 'Payroll Current',
    current: null,
    target: null,
    unit: 'count',
    notes: 'Status flag, not a number. 1 = current, 0 = behind.',
  },
  {
    g: 'guardrails',
    key: 'safetyAudit',
    label: 'Safety Audit Current',
    current: null,
    target: null,
    unit: 'count',
  },
  {
    g: 'guardrails',
    key: 'expenseCoding',
    label: 'Expense Coding Current',
    current: null,
    target: null,
    unit: 'count',
  },
  // Games (store-level health signal; per-game detail lives in the Games section)
  {
    g: 'games',
    key: 'activeGameTickets',
    label: 'Active Game Tickets',
    current: null,
    target: 0,
    unit: 'count',
    notes: 'Open Product Care tickets across all games. Vault target: 0 outstanding.',
  },
];

/** GMIT-specific commitments from the offer letter, encoded for the cadence view. */
export const GMIT_COMMITMENTS: readonly {
  key: string;
  label: string;
  detail: string;
}[] = [
  {
    key: 'cultureMeetings',
    label: 'Monthly culture meetings',
    detail: 'With James Murrell + other GM/ITs; clock in.',
  },
  {
    key: 'workWeek',
    label: 'Work week',
    detail: '45–55 hrs/week expected.',
  },
  {
    key: 'onCall',
    label: 'On-call',
    detail: 'All hours business is open.',
  },
  {
    key: 'minCommitment',
    label: 'Minimum commitment',
    detail: '12 months from start date.',
  },
  {
    key: 'regionalPipeline',
    label: 'Regional Pipeline minimum',
    detail: '12 months.',
  },
  {
    key: 'salariedSchedule',
    label: 'Salaried schedule requirement',
    detail: '5 days × 6+ hrs/week (PTO if not met).',
  },
];

/** Key GMIT dates pulled from the offer letter. */
export const GMIT_MILESTONES: readonly {
  key: string;
  label: string;
  date: string; // ISO date
  owner: string;
}[] = [
  { key: 'start', label: 'GMIT role starts', date: '2026-09-14', owner: 'GM / Ops' },
  {
    key: 'provisional',
    label: '60-day provisional review',
    date: '2026-11-13',
    owner: 'Ops / GM',
  },
  {
    key: 'annualReview',
    label: 'Annual management performance review',
    date: '2026-12-31',
    owner: 'Ops / GM',
  },
];
