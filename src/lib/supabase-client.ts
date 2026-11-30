import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient | null {
  if (typeof window === 'undefined') return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  if (!cachedClient) {
    cachedClient = createClient(url, anonKey);
  }
  return cachedClient;
}

export function subscribeFamilyChannel(
  familyId: string,
  onChange: () => void
): () => void {
  const client = getSupabaseClient();
  if (!client || !familyId) {
    return () => {};
  }

  const channel = client
    .channel(`family-sync-${familyId}`)
    .on('broadcast', { event: 'sync' }, () => {
      onChange();
    })
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}
