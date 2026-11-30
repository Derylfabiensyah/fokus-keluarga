export async function broadcastFamilySync(familyId: string): Promise<void> {
  if (process.env.NODE_ENV === 'test' || !familyId) return;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apiKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !apiKey) return;

  try {
    await fetch(`${url.replace(/\/$/, '')}/realtime/v1/api/broadcast`, {
      method: 'POST',
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            topic: `family-sync-${familyId}`,
            event: 'sync',
            payload: { ts: Date.now() },
          },
        ],
      }),
      signal: AbortSignal.timeout(2000),
    });
  } catch {
    // Non-fatal: client falls back to 15s polling in RealtimeSyncProvider
  }
}
