// 2026-12-21, her catch: Home's greeting always said "Доброе утро" no
// matter the real time of day. 4 bands, device-clock-based - no timezone
// handling needed beyond that, same as every other local-time read in this
// app (e.g. journalDateFormat.ts's own plain `new Date()` use).
export type GreetingBand = 'morning' | 'afternoon' | 'evening' | 'night';

export function getGreetingBand(now: Date = new Date()): GreetingBand {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 23) return 'evening';
  return 'night';
}

export function getGreetingKey(now: Date = new Date()): string {
  const band = getGreetingBand(now);
  return `home.greeting${band[0].toUpperCase()}${band.slice(1)}`;
}
