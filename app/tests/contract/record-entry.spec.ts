import { describe, expect, it } from 'vitest';

import { handleRecordCommand } from '../../src/cli/handlers';

describe('CLI record contract', () => {
  it('returns structured payload for create', () => {
    const result = handleRecordCommand({
      id: '2026-02-15',
      recordedAt: new Date().toISOString(),
      mood: 'good',
      activityName: 'walk',
      activityCompleted: true,
    } as any);

    expect(result.success).toBe(true);
    expect(result.payload).toMatchObject({
      entry: {
        id: '2026-02-15',
        mood: 'good',
      },
    });
  });
});
