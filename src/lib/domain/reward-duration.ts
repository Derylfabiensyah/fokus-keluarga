/**
 * Parses optional hour/minute duration hints from a reward title (e.g. "Main game 1 jam" -> 60,
 * "Scroll medsos 30 menit" -> 30, "1 jam 30 menit" -> 90). Returns null if none detected.
 */
export function detectDurationMinutesFromTitle(title: string): number | null {
  const clean = title.trim();
  if (!clean) return null;

  let totalMinutes = 0;

  const hourMatch = clean.match(/(\d+(?:[.,]\d+)?)\s*(?:jam|hr|hour|hours)\b/i);
  if (hourMatch) {
    const hours = Number.parseFloat(hourMatch[1].replace(',', '.'));
    if (Number.isFinite(hours) && hours > 0) {
      totalMinutes += Math.round(hours * 60);
    }
  }

  const minuteMatch = clean.match(/(\d+)\s*(?:menit|mnt|min|mins|m)\b/i);
  if (minuteMatch) {
    const mins = Number.parseInt(minuteMatch[1], 10);
    if (Number.isFinite(mins) && mins > 0) {
      totalMinutes += mins;
    }
  }

  if (totalMinutes <= 0) return null;
  return Math.min(480, totalMinutes);
}

export function getRemainingRewardSeconds(
  endsAt: Date | string | null | undefined,
  nowMs: number = Date.now()
): number {
  if (!endsAt) return 0;
  const endTime = typeof endsAt === 'string' ? new Date(endsAt).getTime() : endsAt.getTime();
  if (!Number.isFinite(endTime)) return 0;
  return Math.max(0, Math.ceil((endTime - nowMs) / 1000));
}
