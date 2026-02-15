import { useState } from 'react';

import { useHealthForm } from '../hooks/use-health-form';
import { updateMetrics } from '../lib/metrics';
import { syncSnapshot } from '../storage/local-storage-adapter';
import { selectPresets, useEntriesStore } from '../state/entries-store';

export function HealthEntryForm() {
  const { form, rules } = useHealthForm();
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const upsertEntry = useEntriesStore((state) => state.upsertEntry);
  const appendLog = useEntriesStore((state) => state.appendLog);
  const toSnapshot = useEntriesStore((state) => state.toSnapshot);
  const presets = useEntriesStore(selectPresets);

  const onSubmit = form.handleSubmit((values) => {
    const submissionStart = performance.now();
    const entry = {
      id: values.date,
      recordedAt: new Date().toISOString(),
      mood: values.mood,
      activityName: values.activityName,
      weightKg: values.weightKg === '' ? undefined : Number(values.weightKg),
      activityCompleted: values.activityCompleted,
    };
    const action = useEntriesStore.getState().entries[entry.id] ? 'update-entry' : 'create-entry';

    try {
      upsertEntry(entry);
      appendLog({
        id: `${entry.id}-${Date.now()}`,
        action,
        payload: entry,
        createdAt: new Date().toISOString(),
      });
      syncSnapshot(toSnapshot());
      form.reset({ ...values, activityName: '', activityCompleted: false });
      setStatus('success');
    } catch (error) {
      console.error(error);
      setStatus('error');
    } finally {
      requestAnimationFrame(() => {
        const renderEnd = performance.now();
        updateMetrics({
          submissionDurationMs: Math.round(renderEnd - submissionStart),
          renderDurationMs: Math.round(renderEnd - submissionStart),
        });
      });
    }
  }, (errors) => {
    appendLog({
      id: `validation-${Date.now()}`,
      action: 'validation-error',
      payload: { details: errors },
      createdAt: new Date().toISOString(),
    });
    syncSnapshot({ logs: useEntriesStore.getState().logs });
  });

  return (
    <form onSubmit={onSubmit} aria-label="Health entry form">
      <div>
        <label htmlFor="entry-date">日付</label>
        <input id="entry-date" type="date" {...form.register('date', rules.date)} />
        {form.formState.errors.date && <p role="alert">{form.formState.errors.date.message}</p>}
      </div>
      <div>
        <label htmlFor="entry-mood">気分</label>
        <select id="entry-mood" {...form.register('mood', rules.mood)}>
          <option value="good">良い</option>
          <option value="neutral">普通</option>
          <option value="bad">悪い</option>
        </select>
        {form.formState.errors.mood && <p role="alert">{form.formState.errors.mood.message}</p>}
      </div>
      <div>
        <label htmlFor="entry-activity">アクティビティ</label>
        <input
          id="entry-activity"
          type="text"
          list="activity-presets"
          {...form.register('activityName', rules.activityName)}
        />
        {form.formState.errors.activityName && (
          <p role="alert">{form.formState.errors.activityName.message}</p>
        )}
        <datalist id="activity-presets">
          {presets
            .filter((preset) => preset.isActive)
            .slice(0, 5)
            .map((preset) => (
              <option key={preset.id} value={preset.label} />
            ))}
        </datalist>
      </div>
      <div>
        <label htmlFor="entry-weight">体重 (kg)</label>
        <input id="entry-weight" type="number" step="0.1" {...form.register('weightKg', rules.weightKg)} />
        {form.formState.errors.weightKg && <p role="alert">{form.formState.errors.weightKg.message}</p>}
      </div>
      <div>
        <label htmlFor="entry-completed">
          <input id="entry-completed" type="checkbox" {...form.register('activityCompleted')} />
          実行済み
        </label>
      </div>
      <button type="submit">記録する</button>
      {status === 'success' && <p>エントリーを保存しました</p>}
      {status === 'error' && <p role="alert">保存中にエラーが発生しました</p>}
    </form>
  );
}
