import { useMemo } from 'react';
import { useForm } from 'react-hook-form';

import { selectPresets, useEntriesStore } from '../state/entries-store';

export type HealthFormValues = {
  date: string;
  weightKg?: number | '';
  mood: 'good' | 'neutral' | 'bad';
  activityName: string;
  activityCompleted: boolean;
};

const todayIso = () => new Date().toISOString().slice(0, 10);

const defaultValues: HealthFormValues = {
  date: todayIso(),
  weightKg: '',
  mood: 'neutral',
  activityName: '',
  activityCompleted: false,
};

const DAYS_RANGE = 366;

function isWithinRange(value: string): boolean {
  const target = new Date(value).getTime();
  if (Number.isNaN(target)) return false;
  const now = Date.now();
  const diffDays = Math.abs(target - now) / (1000 * 60 * 60 * 24);
  return diffDays <= DAYS_RANGE;
}

export function useHealthForm(initialValues?: Partial<HealthFormValues>) {
  const presets = useEntriesStore(selectPresets);
  const activePresetLabels = useMemo(
    () => presets.filter((preset) => preset.isActive).map((preset) => preset.label),
    [presets],
  );
  const form = useForm<HealthFormValues>({
    mode: 'onChange',
    defaultValues: { ...defaultValues, ...initialValues },
  });

  const rules = useMemo(
    () => ({
      date: {
        required: '日付は必須です',
        validate: (value: string) =>
          (isWithinRange(value) && !Number.isNaN(new Date(value).getTime())) ||
          '過去1年〜未来1年以内で入力してください',
      },
      weightKg: {
        min: { value: 0.1, message: '0.1kg以上で入力してください' },
        max: { value: 500, message: '500kg未満で入力してください' },
      },
      mood: {
        required: '気分を選択してください',
      },
      activityName: {
        required: 'アクティビティを入力してください',
        maxLength: { value: 50, message: '50文字以内で入力してください' },
        validate: (value: string) =>
          activePresetLabels.length === 0 ||
          activePresetLabels.includes(value) ||
          '登録済みのプリセットを選択してください',
      },
    }),
    [activePresetLabels],
  );

  return { form, rules };
}
