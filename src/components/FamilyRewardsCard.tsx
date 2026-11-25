'use client';

import { useEffect, useState } from 'react';
import { Gift, Plus, Trash2, CheckCircle2, Clock } from 'lucide-react';

type RewardItem = {
  id: string;
  title: string;
  costPoints: number;
};

type ClaimItem = {
  id: string;
  rewardTitle: string;
  pointsSpent: number;
  status: 'PENDING' | 'APPROVED';
  createdAt: string;
};

export function FamilyRewardsCard({
  role,
  studentPoints,
  refreshTrigger,
  onAfterChange,
}: {
  role: 'STUDENT' | 'PARENT';
  studentPoints: number;
  refreshTrigger: number;
  onAfterChange: (message?: string, nextPoints?: number) => void;
}) {
  const [rewards, setRewards] = useState<RewardItem[]>([]);
  const [claims, setClaims] = useState<ClaimItem[]>([]);
  const [title, setTitle] = useState('');
  const [costPoints, setCostPoints] = useState(30);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/rewards')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json) return;
        setRewards(json.rewards ?? []);
        setClaims(json.claims ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [refreshTrigger]);

  async function handleCreateReward(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      const res = await fetch('/api/rewards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), costPoints }),
      });
      const json = await res.json();
      if (res.ok && json.reward) {
        setRewards((prev) => [...prev, json.reward].sort((a, b) => a.costPoints - b.costPoints));
        setTitle('');
        setCostPoints(30);
        onAfterChange('Hadiah keluarga baru berhasil ditambahkan.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteReward(id: string) {
    const prevRewards = rewards;
    setRewards((prev) => prev.filter((r) => r.id !== id));
    const res = await fetch(`/api/rewards/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      setRewards(prevRewards);
    }
  }

  async function handleClaimReward(reward: RewardItem) {
    setBusy(true);
    try {
      const res = await fetch(`/api/rewards/${reward.id}/claim`, {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        onAfterChange(json.error ?? 'Gagal menukar poin');
        return;
      }
      if (json.claim) {
        setClaims((prev) => [json.claim, ...prev]);
      }
      onAfterChange(
        `Berhasil menukar ${reward.costPoints} poin untuk "${reward.title}"!`,
        typeof json.points === 'number' ? json.points : undefined
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleApproveClaim(claimId: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/rewards/claims/${claimId}`, {
        method: 'PATCH',
      });
      const json = await res.json();
      if (res.ok && json.claim) {
        setClaims((prev) =>
          prev.map((c) => (c.id === claimId ? { ...c, status: 'APPROVED' } : c))
        );
        onAfterChange('Penukaran hadiah disetujui!');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-violet-600" />
          <div>
            <h2 className="font-bold text-slate-900">
              Hadiah / Tukar Poin Keluarga
            </h2>
            <p className="text-xs text-slate-500">
              {role === 'STUDENT'
                ? `Poinmu saat ini: ${studentPoints} poin`
                : 'Buat daftar hadiah agar poin konsistensi anak bisa ditukar.'}
            </p>
          </div>
        </div>
      </div>

      {role === 'PARENT' && (
        <form
          onSubmit={handleCreateReward}
          className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nama hadiah (mis. Main game 1 jam)"
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={5}
                max={1000}
                value={costPoints}
                onChange={(e) => setCostPoints(Number(e.target.value) || 30)}
                className="w-20 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs text-center font-semibold"
              />
              <span className="text-xs text-slate-600 font-medium">poin</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 text-white px-3.5 py-2 text-xs font-semibold hover:bg-violet-700 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Hadiah
          </button>
        </form>
      )}

      <div className="space-y-2">
        {rewards.length === 0 ? (
          <p className="text-xs text-slate-500">
            Belum ada hadiah yang tersedia.
          </p>
        ) : (
          rewards.map((reward) => {
            const canAfford = studentPoints >= reward.costPoints;
            return (
              <div
                key={reward.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {reward.title}
                  </p>
                  <p className="text-xs text-violet-700 font-semibold">
                    {reward.costPoints} Poin
                  </p>
                </div>

                {role === 'STUDENT' ? (
                  <button
                    type="button"
                    disabled={busy || !canAfford}
                    onClick={() => void handleClaimReward(reward)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      canAfford
                        ? 'bg-violet-600 text-white hover:bg-violet-700 cursor-pointer'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? 'Tukar Poin' : 'Poin Kurang'}
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label="Hapus hadiah"
                    disabled={busy}
                    onClick={() => void handleDeleteReward(reward.id)}
                    className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {claims.length > 0 && (
        <div className="pt-2 border-t border-slate-200 space-y-2">
          <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
            Riwayat Penukaran Poin
          </p>
          {claims.map((claim) => (
            <div
              key={claim.id}
              className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2"
            >
              <div>
                <p className="text-xs font-semibold text-slate-800">
                  {claim.rewardTitle}{' '}
                  <span className="text-slate-500 font-normal">
                    (-{claim.pointsSpent} poin)
                  </span>
                </p>
                <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                  {claim.status === 'APPROVED' ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      Sudah disetujui orang tua
                    </>
                  ) : (
                    <>
                      <Clock className="h-3 w-3 text-amber-600" />
                      Menunggu persetujuan orang tua
                    </>
                  )}
                </p>
              </div>
              {role === 'PARENT' && claim.status === 'PENDING' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleApproveClaim(claim.id)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700 cursor-pointer shrink-0"
                >
                  Setujui
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
