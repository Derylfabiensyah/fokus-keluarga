'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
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
  Play,
} from 'lucide-react';
import { Mascot3DStage } from '@/components/FocusBuddyMascot';
import { detectDurationMinutesFromTitle } from '@/lib/domain/reward-duration';
import { CACHE_KEYS, getCached, setCached } from '@/lib/client-cache';

export type RewardItem = {
  id: string;
  title: string;
  costPoints: number;
  durationMinutes?: number | null;
};

export type ClaimItem = {
  id: string;
  rewardTitle: string;
  pointsSpent: number;
  durationMinutes?: number | null;
  status: 'PENDING' | 'APPROVED' | 'ACTIVE' | 'COMPLETED';
  startedAt?: string | null;
  endsAt?: string | null;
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
  onStartReward,
}: {
  role: 'STUDENT' | 'PARENT';
  studentPoints: number;
  refreshTrigger: number;
  onAfterChange: (message?: string, nextPoints?: number) => void;
  onStartReward?: (claim: ClaimItem) => void;
}) {
  const [rewards, setRewards] = useState<RewardItem[]>(
    () => getCached<{ rewards?: RewardItem[] }>(CACHE_KEYS.REWARDS)?.rewards ?? []
  );
  const [claims, setClaims] = useState<ClaimItem[]>(
    () => getCached<{ claims?: ClaimItem[] }>(CACHE_KEYS.REWARDS)?.claims ?? []
  );
  const [title, setTitle] = useState('');
  const [costPoints, setCostPoints] = useState(30);
  const [durationInput, setDurationInput] = useState('');
  const [durationTouched, setDurationTouched] = useState(false);
  const [isLoading, setIsLoading] = useState(
    () => getCached<{ rewards?: RewardItem[] }>(CACHE_KEYS.REWARDS) === null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/rewards')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json) return;
        setCached(CACHE_KEYS.REWARDS, json);
        setRewards(json.rewards ?? []);
        setClaims(json.claims ?? []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTrigger]);

  async function handleCreateReward(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const trimmedDuration = durationInput.trim();
    const parsedDuration = trimmedDuration ? Number(trimmedDuration) : null;
    const durationMinutes =
      parsedDuration !== null && Number.isFinite(parsedDuration) && parsedDuration > 0
        ? Math.min(480, Math.max(1, Math.round(parsedDuration)))
        : null;

    setBusy(true);
    try {
      const res = await fetch('/api/rewards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          costPoints,
          durationMinutes,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        onAfterChange(json.error ?? 'Gagal menambahkan hadiah.');
        return;
      }
      if (json.reward) {
        setRewards((prev) =>
          [...prev, json.reward].sort((a, b) => a.costPoints - b.costPoints)
        );
        setTitle('');
        setCostPoints(30);
        setDurationInput('');
        setDurationTouched(false);
        onAfterChange('Hadiah keluarga baru berhasil ditambahkan.');
      }
    } catch {
      onAfterChange('Tidak dapat terhubung ke server.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteReward(id: string) {
    const prevRewards = rewards;
    const nextRewards = rewards.filter((r) => r.id !== id);
    setRewards(nextRewards);
    try {
      const res = await fetch(`/api/rewards/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        setRewards(prevRewards);
        onAfterChange('Gagal menghapus hadiah.');
        return;
      }
      setCached(CACHE_KEYS.REWARDS, { rewards: nextRewards, claims });
      onAfterChange('Hadiah berhasil dihapus.');
    } catch {
      setRewards(prevRewards);
      onAfterChange('Tidak dapat terhubung ke server.');
    }
  }

  async function handleClaimReward(reward: RewardItem) {
    setBusy(true);
    try {
      const res = await fetch(`/api/rewards/${reward.id}/claim`, {
        method: 'POST',
      });
      const json = await res.json().catch(() => ({}));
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
    } catch {
      onAfterChange('Tidak dapat terhubung ke server.');
    } finally {
      setBusy(false);
    }
  }

  async function handleClaimAction(
    claimId: string,
    action: 'APPROVE' | 'START' | 'COMPLETE'
  ) {
    setBusy(true);
    try {
      const res = await fetch(`/api/rewards/claims/${claimId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        onAfterChange(json.error ?? 'Gagal memperbarui status hadiah');
        return;
      }
      if (json.claim) {
        setClaims((prev) =>
          prev.map((c) => (c.id === claimId ? json.claim : c))
        );
        if (action === 'APPROVE') {
          onAfterChange('Penukaran hadiah disetujui!');
        } else if (action === 'START') {
          onAfterChange(`Mode Hadiah "${json.claim.rewardTitle}" dimulai!`);
          onStartReward?.(json.claim);
        } else {
          onAfterChange(
            json.claim.durationMinutes
              ? 'Waktu Hadiah Selesai—terima kasih sudah menepati batas waktu!'
              : 'Hadiah ditandai sudah selesai dipakai!'
          );
        }
      }
    } catch {
      onAfterChange('Tidak dapat terhubung ke server.');
    } finally {
      setBusy(false);
    }
  }

  const hasActiveReward = claims.some((c) => c.status === 'ACTIVE');

  const nextTarget =
    rewards.find((r) => r.costPoints > studentPoints)?.costPoints ??
    rewards[rewards.length - 1]?.costPoints ??
    50;
  const progressPct = Math.min(
    100,
    Math.round((studentPoints / Math.max(1, nextTarget)) * 100)
  );

  return (
    <div className="rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-4 sm:p-5 space-y-4">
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
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800 tabular-nums">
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

      {/* Vertical form with optional smart-detected duration */}
      {role === 'PARENT' && (
        <form
          onSubmit={handleCreateReward}
          className="bg-[#F7F9FC] border border-slate-200/70 rounded-2xl p-3.5 space-y-2.5"
        >
          <input
            type="text"
            required
            value={title}
            onChange={(e) => {
              const nextTitle = e.target.value;
              setTitle(nextTitle);
              if (!durationTouched) {
                const detected = detectDurationMinutesFromTitle(nextTitle);
                setDurationInput(detected ? String(detected) : '');
              }
            }}
            placeholder="Nama hadiah (mis. Main game 1 jam)"
            className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="reward-cost-points"
                className="block text-[11px] font-bold text-slate-600 mb-1"
              >
                Harga (Poin)
              </label>
              <input
                id="reward-cost-points"
                type="number"
                aria-label="Biaya poin hadiah"
                min={5}
                max={1000}
                value={costPoints}
                onChange={(e) => setCostPoints(Number(e.target.value) || 30)}
                className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <div>
              <label
                htmlFor="reward-duration-minutes"
                className="block text-[11px] font-bold text-slate-600 mb-1"
              >
                Durasi (Menit)
              </label>
              <input
                id="reward-duration-minutes"
                type="number"
                aria-label="Durasi (menit, opsional)"
                min={1}
                max={480}
                placeholder="Opsional"
                value={durationInput}
                onChange={(e) => {
                  setDurationTouched(true);
                  setDurationInput(e.target.value);
                }}
                className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 placeholder:text-slate-400 tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-[#1D4ED8] text-white px-4 py-2 text-xs font-bold shadow-[0_3px_0_#1E40AF] active:translate-y-0.5 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Hadiah
          </button>
        </form>
      )}

      <div
        className={`grid grid-cols-1 gap-3 ${
          role === 'PARENT' ? '' : 'sm:grid-cols-2'
        }`}
      >
        {isLoading ? (
          <>
            {[0, 1].map((idx) => (
              <div
                key={idx}
                aria-hidden="true"
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-slate-50 p-3.5 animate-pulse"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="h-10 w-10 rounded-xl bg-slate-200 shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3.5 w-32 rounded bg-slate-200" />
                    <div className="h-3 w-20 rounded bg-slate-200" />
                  </div>
                </div>
                <div className="h-8 w-16 rounded-xl bg-slate-200 shrink-0" />
              </div>
            ))}
          </>
        ) : rewards.length === 0 ? (
          <div
            className={`${
              role === 'PARENT' ? '' : 'sm:col-span-2 '
            }rounded-2xl bg-white border border-dashed border-slate-200 p-4 text-center space-y-2`}
          >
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
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                  role === 'STUDENT'
                    ? canAfford
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-slate-50/70 border-slate-200/70'
                    : 'bg-slate-50/70 border-slate-200/70'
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
                      <p
                        className={`text-sm font-bold text-slate-900 ${
                          role === 'PARENT' ? 'leading-snug' : 'truncate'
                        }`}
                      >
                        {reward.title}
                      </p>
                      {role === 'STUDENT' && canAfford && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Siap Ditukar
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <p className="text-xs font-bold text-[#92400E] tabular-nums">
                        {reward.costPoints} Poin
                      </p>
                      {typeof reward.durationMinutes === 'number' &&
                        reward.durationMinutes > 0 && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 tabular-nums">
                            <Clock className="h-2.5 w-2.5" />
                            {reward.durationMinutes} menit
                          </span>
                        )}
                    </div>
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
                ) : confirmDeleteId === reward.id ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setConfirmDeleteId(null);
                        void handleDeleteReward(reward.id);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label="Hapus hadiah"
                    disabled={busy}
                    onClick={() => setConfirmDeleteId(reward.id)}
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
              className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 ${
                claim.status === 'ACTIVE'
                  ? 'bg-amber-50 border-[#F59E0B]'
                  : 'bg-[#F7F9FC] border-slate-200'
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">
                  {claim.rewardTitle}{' '}
                  <span className="text-slate-600 font-medium tabular-nums">
                    (-{claim.pointsSpent} poin)
                  </span>
                </p>
                <p className="text-xs font-medium text-slate-600 flex items-center gap-1 mt-0.5">
                  {claim.status === 'PENDING' && (
                    <>
                      <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
                      Menunggu persetujuan orang tua
                    </>
                  )}
                  {claim.status === 'APPROVED' && (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                      {claim.durationMinutes
                        ? `Voucher siap dipakai • ${claim.durationMinutes} menit`
                        : 'Sudah disetujui orang tua — voucher siap dipakai'}
                    </>
                  )}
                  {claim.status === 'ACTIVE' && (
                    <>
                      <Clock className="h-3.5 w-3.5 text-[#D97706]" />
                      Mode Hadiah sedang berjalan
                    </>
                  )}
                  {claim.status === 'COMPLETED' && (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-slate-500" />
                      Selesai digunakan
                    </>
                  )}
                </p>
              </div>
              {role === 'PARENT' && claim.status === 'PENDING' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleClaimAction(claim.id, 'APPROVE')}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-[0_3px_0_#047857] active:translate-y-0.5 cursor-pointer shrink-0"
                >
                  Setujui
                </button>
              )}
              {role === 'STUDENT' &&
                claim.status === 'APPROVED' &&
                claim.durationMinutes && (
                  <button
                    type="button"
                    disabled={busy || hasActiveReward}
                    title={
                      hasActiveReward
                        ? 'Selesaikan waktu hadiah aktif terlebih dahulu'
                        : undefined
                    }
                    onClick={() => void handleClaimAction(claim.id, 'START')}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] disabled:bg-slate-200 disabled:text-slate-500 text-slate-950 text-xs font-bold shadow-[0_3px_0_#B45309] disabled:shadow-none active:translate-y-0.5 cursor-pointer disabled:cursor-not-allowed shrink-0"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    Mulai Waktu Hadiah
                  </button>
                )}
              {role === 'STUDENT' &&
                claim.status === 'APPROVED' &&
                !claim.durationMinutes && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleClaimAction(claim.id, 'COMPLETE')}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-[0_3px_0_#047857] active:translate-y-0.5 cursor-pointer shrink-0"
                  >
                    Tandai Sudah Dipakai
                  </button>
                )}
              {role === 'STUDENT' && claim.status === 'ACTIVE' && (
                <Link
                  href="/student"
                  className="px-3.5 py-1.5 rounded-xl bg-[#16222B] hover:bg-slate-800 text-amber-300 text-xs font-bold border border-amber-400/50 shrink-0"
                >
                  Lihat Timer
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
