const cache = new Map<string, unknown>();

export const CACHE_KEYS = {
  STATUS: 'family_status',
  TASKS: 'student_tasks',
  REWARDS: 'family_rewards',
} as const;

export function getCached<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  return (cache.get(key) as T | undefined) ?? null;
}

export function setCached<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  cache.set(key, value);
}

export function clearClientCache(): void {
  cache.clear();
}
