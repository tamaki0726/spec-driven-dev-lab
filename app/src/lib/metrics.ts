export interface HealthTrackerMetrics {
  submissionDurationMs: number;
  renderDurationMs: number;
  calendarRenderDurationMs: number;
}

declare global {
  interface Window {
    __healthTrackerMetrics: HealthTrackerMetrics;
  }
}

const defaultMetrics: HealthTrackerMetrics = {
  submissionDurationMs: 0,
  renderDurationMs: 0,
  calendarRenderDurationMs: 0,
};

export function getMetrics(): HealthTrackerMetrics {
  if (typeof window === 'undefined') {
    return { ...defaultMetrics };
  }
  if (!window.__healthTrackerMetrics) {
    window.__healthTrackerMetrics = { ...defaultMetrics };
  }
  return window.__healthTrackerMetrics;
}

export function updateMetrics(values: Partial<HealthTrackerMetrics>) {
  const metrics = getMetrics();
  Object.assign(metrics, values);
}
