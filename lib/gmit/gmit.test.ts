import { describe, expect, it } from 'vitest';

import {
  CADENCE_ACTIONS,
  frequencyLabel,
  getActionsForDate,
  getRecurringActions,
  getWeekdayActions,
  weekdayToFrequency,
} from './cadence';
import {
  G_DEFINITIONS,
  G_KEYS,
  GMIT_COMMITMENTS,
  GMIT_MILESTONES,
  STORE_KPIS,
} from './domain';
import {
  countTrackedMetrics,
  formatMetricValue,
  getMetricStatus,
  groupKpisByG,
  statusLabel,
} from './kpis';

describe('GMIT domain — 5 Gs', () => {
  it('defines all five Gs with vault-sourced questions', () => {
    expect(G_KEYS).toEqual(['guides', 'guests', 'games', 'guardrails', 'gold']);
    for (const key of G_KEYS) {
      const def = G_DEFINITIONS[key];
      expect(def.label).toBeTruthy();
      expect(def.question).toBeTruthy();
      expect(def.source).toMatch(/vault|Store KPIs|GM Operating Cadence/i);
    }
  });

  it('encodes the GMIT commitments from the offer letter', () => {
    const keys = GMIT_COMMITMENTS.map((c) => c.key);
    expect(keys).toContain('cultureMeetings');
    expect(keys).toContain('onCall');
    expect(keys).toContain('minCommitment');
  });

  it('encodes the GMIT milestones with the Sep 14 start date', () => {
    const start = GMIT_MILESTONES.find((m) => m.key === 'start');
    expect(start?.date).toBe('2026-09-14');
    const provisional = GMIT_MILESTONES.find((m) => m.key === 'provisional');
    expect(provisional?.date).toBe('2026-11-13');
  });
});

describe('GMIT domain — store KPIs', () => {
  it('has KPIs spanning the 5 Gs', () => {
    const byG = groupKpisByG();
    // Every G should have at least one tracked metric.
    for (const key of G_KEYS) {
      expect(byG[key].length).toBeGreaterThan(0);
    }
    // Gold/Guests should include the business KPIs from the vault.
    const goldKeys = byG.gold.map((m) => m.key);
    expect(goldKeys).toContain('revenueMtd');
    expect(goldKeys).toContain('staffingEfficiency');
  });

  it('encodes vault targets of 0 for the lower-is-better metrics', () => {
    const open = STORE_KPIS.find((m) => m.key === 'openPositions');
    expect(open?.target).toBe(0);
    const negatives = STORE_KPIS.find((m) => m.key === 'negativeReviews');
    expect(negatives?.target).toBe(0);
  });

  it('reports untracked metrics as null current (verify from live systems)', () => {
    const untracked = STORE_KPIS.filter((m) => m.current === null);
    expect(untracked.length).toBe(STORE_KPIS.length);
    expect(countTrackedMetrics()).toBe(0);
  });
});

describe('GMIT KPI status logic', () => {
  it('returns unknown when current or target is null', () => {
    expect(getMetricStatus({ g: 'gold', key: 'x', label: 'x', current: null, target: 90, unit: 'percent' })).toBe('unknown');
    expect(getMetricStatus({ g: 'gold', key: 'x', label: 'x', current: 80, target: null, unit: 'percent' })).toBe('unknown');
  });

  it('treats higher-is-better metrics: at/above target is on track', () => {
    const metric = { g: 'gold' as const, key: 'replayRate', label: 'Replay', current: 92, target: 90, unit: 'percent' as const };
    expect(getMetricStatus(metric)).toBe('onTrack');
    expect(getMetricStatus({ ...metric, current: 82 })).toBe('watch');
    expect(getMetricStatus({ ...metric, current: 70 })).toBe('needsFocus');
  });

  it('treats lower-is-better metrics (target 0): at/below is on track', () => {
    const metric = { g: 'guests' as const, key: 'openPositions', label: 'Open', current: 0, target: 0, unit: 'count' as const };
    expect(getMetricStatus(metric)).toBe('onTrack');
    expect(getMetricStatus({ ...metric, current: 1 })).toBe('watch');
    expect(getMetricStatus({ ...metric, current: 3 })).toBe('needsFocus');
  });

  it('formats values by unit and shows em dash for null', () => {
    expect(formatMetricValue({ g: 'gold', key: 'x', label: 'x', current: null, target: null, unit: 'percent' })).toBe('—');
    expect(formatMetricValue({ g: 'gold', key: 'x', label: 'x', current: 92, target: null, unit: 'percent' })).toBe('92%');
    expect(formatMetricValue({ g: 'gold', key: 'x', label: 'x', current: 50000, target: null, unit: 'currency' })).toBe('$50,000');
    expect(statusLabel('onTrack')).toBe('On track');
    expect(statusLabel('unknown')).toBe('Not set');
  });
});

describe('GM Operating Cadence engine', () => {
  it('encodes daily actions for every day', () => {
    const daily = CADENCE_ACTIONS.filter((a) => a.frequency === 'daily');
    expect(daily.length).toBeGreaterThanOrEqual(7);
    // The opening-priorities daily action is present.
    expect(daily.some((a) => a.action.includes('Opening priorities'))).toBe(true);
  });

  it('maps JS weekday to frequency correctly', () => {
    expect(weekdayToFrequency(0)).toBe('sunday');
    expect(weekdayToFrequency(1)).toBe('monday');
    expect(weekdayToFrequency(6)).toBe('saturday');
  });

  it('returns daily + weekday-specific actions for a given date', () => {
    // Monday, 2026-09-14 (GMIT start) is a Monday (getDay() === 1).
    const monday = new Date('2026-09-14T09:00:00');
    expect(monday.getDay()).toBe(1);
    const actions = getActionsForDate(monday);
    // Daily actions always present.
    expect(actions.some((a) => a.frequency === 'daily')).toBe(true);
    // Monday-specific actions present.
    expect(actions.some((a) => a.action.includes('Payroll review'))).toBe(true);
    // Tuesday-specific actions absent.
    expect(actions.some((a) => a.action.includes('NPS / guest feedback deep dive'))).toBe(false);
  });

  it('separates weekday vs recurring (non-day) actions', () => {
    const mondayActions = getWeekdayActions('monday');
    expect(mondayActions.every((a) => a.frequency === 'monday')).toBe(true);
    const recurring = getRecurringActions();
    expect(recurring.some((a) => a.action.includes('KPI review'))).toBe(true);
    expect(recurring.every((a) => a.frequency !== 'daily')).toBe(true);
  });

  it('produces readable frequency labels', () => {
    expect(frequencyLabel('daily')).toBe('Daily');
    expect(frequencyLabel('twice-monthly')).toBe('Twice Monthly');
    expect(frequencyLabel('monday')).toBe('Monday');
  });
});
