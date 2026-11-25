'use client';

import { useEffect } from 'react';
import { subscribeFamilyChannel } from '@/lib/supabase-client';

export function RealtimeSyncProvider({
  familyId,
  onSync,
}: {
  familyId: string | null;
  onSync: () => void;
}) {
  useEffect(() => {
    if (!familyId) return;

    const unsubscribe = subscribeFamilyChannel(familyId, onSync);
    const intervalId = window.setInterval(onSync, 15_000);

    return () => {
      unsubscribe();
      window.clearInterval(intervalId);
    };
  }, [familyId, onSync]);

  return null;
}
