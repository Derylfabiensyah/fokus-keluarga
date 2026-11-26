'use client';

import { useEffect, useState } from 'react';
import {
  Gift,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Gamepad2,
  Home,
  BookOpen,
  Utensils,
} from 'lucide-react';
import { Mascot3DStage } from '@/components/FocusBuddyMascot';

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

function getRewardVisual(title: string) {
  const t = title.toLowerCase();
  if (t.includes('game') || t.includes('main') || t.includes('ps')) {
    return {
      Icon: Gamepad2,
      boxClass: 'bg-blue-100 text-blue-600',
    };
  }
  if (t.includes('tugas rumah') || t.includes('bebas') || t.includes('cuci') || t.includes('sapu')) {
    return {
      Icon: Home,
      boxClass: 'bg-emerald-100 text-emerald-600',
    };
  }
  if (t.includes('buku') || t.includes('komik') || t.includes('baca')) {
    return {
      Icon: BookOpen,
      boxClass: 'bg-blue-100 text-blue-600',
    };
  }
  if (t.includes('jajan') || t.includes('es') || t.includes('makan') || t.includes('pizza')) {
    return {
      Icon: Utensils,
      boxClass: 'bg-amber-100 text-amber-600',
    };
  }
  return {
    Icon: Gift,
    boxClass: 'bg-amber-100 text-amber-600',
  };
}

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
  const progressPct = Math.min(
    100,
    Math.round((studentPoints / Math.max(1, nextTarget)) * 100)
  );

  return (
    <div className="rounded-[22px] bg-white border-2 border-slate-200 shadow-[0_5px_0_#e2e8f0] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Gift className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-base">
              {role === 'STUDENT' ? 'Toko Hadiah Keluarga' : 'Persetujuan & Hadiah'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {role === 'STUDENT'
                ? 'Tukar poin konsistensimu dengan hadiah yang disepakati'
                : 'Kelola daftar hadiah & setujui klaim penukaran poin'}
            </p>
          </div>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 border border-[#F59E0B] text-amber-800 tabular-nums">
          PROGRES: {studentPoints} / {nextTarget} POIN
        </span>
      </div>

      {role === 'STUDENT' && (
        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* Full-width input above cost + button so placeholder never truncates */}
      {role === 'PARENT' && (
        <form
          onSubmit={handleCreateReward}
          className="bg-[#F7F9FC] border-2 border-slate-200 rounded-2xl p-3.5 space-y-2.5"
        >
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nama hadiah (mis. Main game 1 jam)"
            className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <input
                type="number"
                aria-label="Biaya poin hadiah"
                min={5}
                max={1000}
                value={costPoints}
                onChange={(e) => setCostPoints(Number(e.target.value) || 30)}
                className="w-20 rounded-xl border-2 border-slate-200 bg-white px-2.5 py-2 text-xs text-center font-bold text-slate-900 tabular-nums focus:outline-none focus:border-[#2563EB]"
              />
              <span className="text-xs text-slate-600 font-bold">poin</span>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-[#1D4ED8] text-white px-4 py-2 text-xs font-bold shadow-[0_3px_0_#1E40AF] active:translate-y-0.5 disabled:opacity-60 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Hadiah
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {rewards.length === 0 ? (
          <div className="sm:col-span-2 rounded-2xl bg-white border border-dashed border-slate-200 p-4 text-center space-y-2">
            <Mascot3DStage
              size={96}
              darkSurface={false}
              className="w-[96px] h-auto mx-auto"
            />
            <p className="text-sm font-medium text-slate-600">
              Belum ada hadiah yang tersedia.
            </p>
          </div>
        ) : (
          rewards.map((reward) => {
            const canAfford = studentPoints >= reward.costPoints;
            const { Icon, boxClass } = getRewardVisual(reward.title);
            return (
              <div
                key={reward.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-3.5 transition ${
                  role === 'STUDENT'
                    ? canAfford
                      ? 'bg-white border-emerald-300'
                      : 'bg-slate-100 border-slate-200'
                    : 'bg-[#F7F9FC] border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${boxClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {reward.title}
                      </p>
                      {role === 'STUDENT' && canAfford && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D1FAE5] border border-[#10B981] text-[#065F46]">
                          Siap Ditukar
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[#92400E] tabular-nums mt-0.5">
                      {reward.costPoints} Poin
                    </p>
                  </div>
                </div>

                {role === 'STUDENT' ? (
                  <button
                    type="button"
                    disabled={busy || !canAfford}
                    onClick={() => void handleClaimReward(reward)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold tabular-nums transition shrink-0 ${
                      canAfford
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_3px_0_#047857] active:translate-y-0.5 cursor-pointer'
                        : 'bg-slate-100 border border-slate-200 text-slate-500 cursor-not-allowed'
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
                    className="text-slate-400 hover:text-[#EF4444] p-1 cursor-pointer shrink-0"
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
        <div className="pt-3 border-t border-slate-200 space-y-2">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            Riwayat Penukaran Poin
          </p>
          {claims.map((claim) => (
            <div
              key={claim.id}
              className="flex items-center justify-between gap-2 rounded-2xl bg-[#F7F9FC] border border-slate-200 px-3.5 py-2.5"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {claim.rewardTitle}{' '}
                  <span className="text-slate-600 font-medium tabular-nums">
                    (-{claim.pointsSpent} poin)
                  </span>
                </p>
                <p className="text-xs font-medium text-slate-600 flex items-center gap-1 mt-0.5">
                  {claim.status === 'APPROVED' ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                      Sudah disetujui orang tua
                    </>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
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
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-[0_3px_0_#047857] active:translate-y-0.5 cursor-pointer shrink-0"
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
