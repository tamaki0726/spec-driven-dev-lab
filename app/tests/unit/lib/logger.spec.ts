import { describe, expect, it, vi } from 'vitest';

import { logEvent, withDuration } from '../../../src/lib/logger';

describe('logger', () => {
  it('emits structured JSON lines', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    logEvent('test-action', { foo: 'bar' });
    withDuration('duration-action', () => {}, { sample: true });
    const payload = spy.mock.calls.map(([line]) => JSON.parse(line));
    payload.forEach((event: Record<string, unknown>) => {
      event.timestamp = '[timestamp]';
      if (event.durationMs) {
        event.durationMs = 0;
      }
    });
    expect(payload).toMatchInlineSnapshot(`
      [
        {
          "action": "test-action",
          "durationMs": undefined,
          "level": "info",
          "payload": {
            "foo": "bar",
          },
          "timestamp": "[timestamp]",
        },
        {
          "action": "duration-action",
          "durationMs": 0,
          "level": "info",
          "payload": {
            "sample": true,
          },
          "timestamp": "[timestamp]",
        },
      ]
    `);
    spy.mockRestore();
  });
});
