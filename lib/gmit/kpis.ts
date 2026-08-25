/**
 * GMIT KPI helpers — pure grouping + status logic over STORE_KPIS.
 *
 * Maps the flat STORE_KPIS list into the 5 Gs and computes a simple
 * status (onTrack / watch / needsFocus) where the vault defines a target.
 * For "lower is better" metrics (open positions, negative reviews, recoveries)
 * the logic inverts: at-or-below target is on track.
 *
 * No PII, no network, no browser APIs.
 */

import { G_DEFINITIONS, G_KEYS, STORE_KPIS, type GKey, type GMetric } from './domain';

export type KpiStatus = 'onTrack' | 'watch' | 'needsFocus' | 'unknown';

/** Metrics where the vault target is "0" and lower is better. */
const LOWER_IS_BETTER = new Set([
  'openPositions',
  'activeRecoveries',
  'negativeReviews',
]);

/**
 * Group store KPIs by their owning G.
 * Returns a record keyed by GKey with the metrics for that G.
 */
export function groupKpisByG(): Record<GKey, GMetric[]> {
  const grouped = {} as Record<GKey, GMetric[]>;
  for (const key of G_KEYS) {
    grouped[key] = [];
  }
  for (const metric of STORE_KPIS) {
    grouped[metric.g].push(metric);
  }
  return grouped;
}

/**
 * Compute status for a single metric against its vault target.
 * Returns 'unknown' when current or target is null (not yet verified).
 */
export function getMetricStatus(metric: GMetric): KpiStatus {
  if (metric.current === null || metric.target === null) {
    return 'unknown';
  }

  const current = metric.current;
  const target = metric.target;

  if (LOWER_IS_BETTER.has(metric.key)) {
    // Absolute buffer avoids a 0-target collapsing straight to needsFocus.
    const buffer = Math.max(1, Math.round(target * 0.5));
    if (current <= target) return 'onTrack';
    if (current <= target + buffer) return 'watch';
    return 'needsFocus';
  }

  // Higher is better (or at/above target).
  if (current >= target) return 'onTrack';
  if (current >= target * 0.9) return 'watch';
  return 'needsFocus';
}

export function statusLabel(status: KpiStatus): string {
  switch (status) {
    case 'onTrack':
      return 'On track';
    case 'watch':
      return 'Watch';
    case 'needsFocus':
      return 'Needs focus';
    default:
      return 'Not set';
  }
}

/** Format a metric value for display given its unit. */
export function formatMetricValue(metric: GMetric): string {
  if (metric.current === null) return '—';
  if (metric.unit === 'percent') return `${metric.current}%`;
  if (metric.unit === 'currency') return `$${metric.current.toLocaleString('en-US')}`;
  return metric.current.toLocaleString('en-US');
}

/** Count of metrics that have a defined target and a current value. */
export function countTrackedMetrics(): number {
  return STORE_KPIS.filter((m) => m.current !== null && m.target !== null).length;
}

export { G_DEFINITIONS, G_KEYS, STORE_KPIS };
