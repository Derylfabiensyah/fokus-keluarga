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
        setRewards((prev) =>
          [...prev, json.reward].sort((a, b) => a.costPoints - b.costPoints)
        );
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

  const nextTarget =
    rewards.find((r) => r.costPoints > studentPoints)?.costPoints ??
    rewards[rewards.length - 1]?.costPoints ??
    50;
  const progressPct = Math.min(100, Math.round((studentPoints / Math.max(1, nextTarget)) * 100));

  return (
    <div className="rounded-[22px] bg-[#FAF5FF] border-2 border-purple-200 shadow-[0_5px_0_#ddd6fe] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-purple-200/80 text-purple-800 flex items-center justify-center">
            <Gift className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display font-bold text-purple-950 text-base">
              {role === 'STUDENT' ? 'Toko Hadiah Keluarga' : 'Persetujuan & Hadiah'}
            </h2>
            <p className="text-[11px] font-semibold text-purple-700">
              {role === 'STUDENT'
                ? 'Tukar poin konsistensimu dengan hadiah'
                : 'Kelola daftar hadiah & setujui klaim anak'}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-purple-200/80 text-purple-900">
          PROGRES: {studentPoints} / {nextTarget} POIN
        </span>
      </div>

      {role === 'STUDENT' && (
        <div className="w-full h-2.5 rounded-full bg-purple-200/70 overflow-hidden">
          <div
            className="h-full rounded-full bg-violet-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {role === 'PARENT' && (
        <form
          onSubmit={handleCreateReward}
          className="bg-white border-2 border-purple-200 rounded-2xl p-3 space-y-2.5"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nama hadiah (mis. Main game 1 jam)"
              className="flex-1 rounded-xl border-2 border-purple-100 bg-slate-50 px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={5}
                max={1000}
                value={costPoints}
                onChange={(e) => setCostPoints(Number(e.target.value) || 30)}
                className="w-20 rounded-xl border-2 border-purple-100 bg-slate-50 px-2.5 py-2 text-xs text-center font-extrabold"
              />
              <span className="text-xs text-purple-800 font-bold">poin</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white px-3.5 py-2 text-xs font-extrabold shadow-[0_3px_0_#5b21b6] active:translate-y-0.5 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Hadiah
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {rewards.length === 0 ? (
          <p className="text-xs font-semibold text-purple-700/80 sm:col-span-2">
            Belum ada hadiah yang tersedia.
          </p>
        ) : (
          rewards.map((reward) => {
            const canAfford = studentPoints >= reward.costPoints;
            return (
              <div
                key={reward.id}
                className="flex items-center justify-between gap-2 rounded-2xl bg-white border-2 border-purple-200 p-3"
              >
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {reward.title}
                  </p>
                  <p className="text-xs text-violet-700 font-bold">
                    {reward.costPoints} Poin
                  </p>
                </div>

                {role === 'STUDENT' ? (
                  <button
                    type="button"
                    disabled={busy || !canAfford}
                    onClick={() => void handleClaimReward(reward)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition shrink-0 ${
                      canAfford
                        ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-[0_3px_0_#5b21b6] active:translate-y-0.5 cursor-pointer'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? 'Tukar' : `${studentPoints}/${reward.costPoints}`}
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label="Hapus hadiah"
                    disabled={busy}
                    onClick={() => void handleDeleteReward(reward.id)}
                    className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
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
        <div className="pt-2 border-t border-purple-200 space-y-2">
          <p className="text-[11px] font-extrabold text-purple-800 uppercase tracking-wider">
            Riwayat Penukaran Poin
          </p>
          {claims.map((claim) => (
            <div
              key={claim.id}
              className="flex items-center justify-between gap-2 rounded-2xl bg-white border border-purple-200 px-3 py-2.5"
            >
              <div>
                <p className="text-xs font-extrabold text-slate-800">
                  {claim.rewardTitle}{' '}
                  <span className="text-slate-500 font-semibold">
                    (-{claim.pointsSpent} poin)
                  </span>
                </p>
                <p className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mt-0.5">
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
                  className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold shadow-[0_3px_0_#047857] active:translate-y-0.5 cursor-pointer shrink-0"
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
