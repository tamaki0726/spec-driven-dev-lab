#!/usr/bin/env node
import { handleCalendarCommand, handleRecordCommand, handleStorageCommand, handleValidateCommand } from './handlers';

const [, , command, ...rest] = process.argv;

const parseArgs = (argv: string[]) => {
  const params: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i];
    if (!key?.startsWith('--')) continue;
    const value = argv[i + 1] ?? '';
    params[key.slice(2)] = value;
  }
  return params;
};

function run() {
  const args = parseArgs(rest);
  let result;
  switch (command) {
    case 'record':
      result = handleRecordCommand({
        id: args.date,
        recordedAt: new Date().toISOString(),
        mood: args.mood as any,
        activityName: args.activity,
        activityCompleted: args.completed === 'true',
        weightKg: args.weight ? Number(args.weight) : undefined,
      } as any);
      break;
    case 'calendar':
      result = handleCalendarCommand({
        year: Number(args.year),
        month: Number(args.month),
      });
      break;
    case 'storage':
      result = handleStorageCommand();
      break;
    case 'validate':
      result = handleValidateCommand(args.field ?? '', args.value ?? '');
      break;
    default:
      throw new Error(`Unknown command: ${command}`);
  }
  console.log(JSON.stringify(result, null, 2));
  if (
    command === 'storage' &&
    Array.isArray((result.payload as { differences?: unknown[] })?.differences) &&
    (result.payload as { differences?: unknown[] }).differences!.length > 0
  ) {
    process.exitCode = 1;
  }
}

run();
