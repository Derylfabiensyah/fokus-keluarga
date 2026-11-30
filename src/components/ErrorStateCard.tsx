'use client';

import Link from 'next/link';
import { Mascot3DStage } from '@/components/FocusBuddyMascot';

type ErrorStateCardProps = {
  badgeLabel: string;
  badgeVariant: 'indigo' | 'red';
  title: string;
  description: string;
  primaryLabel: string;
  primaryHref?: string;
  onRetry?: () => void;
  secondaryLabel?: string;
  secondaryHref?: string;
};

const BADGE_CLASSES: Record<ErrorStateCardProps['badgeVariant'], string> = {
  indigo: 'bg-indigo-100 text-indigo-800',
  red: 'bg-red-100 text-red-700',
};

export function ErrorStateCard({
  badgeLabel,
  badgeVariant,
  title,
  description,
  primaryLabel,
  primaryHref = '/',
  onRetry,
  secondaryLabel,
  secondaryHref,
}: ErrorStateCardProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC] bg-dot-grid px-4 py-10">
      <div className="max-w-md w-full rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-6 sm:p-8 text-center space-y-4">
        <Mascot3DStage
          size={160}
          darkSurface={false}
          className="w-[160px] h-auto mx-auto"
        />

        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${BADGE_CLASSES[badgeVariant]}`}
        >
          {badgeLabel}
        </span>

        <h1 className="font-display text-xl sm:text-2xl font-semibold text-slate-900">
          {title}
        </h1>

        <p className="text-sm text-slate-600 leading-relaxed">{description}</p>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold shadow-[0_3px_0_#1E40AF] active:translate-y-0.5 transition cursor-pointer"
            >
              {primaryLabel}
            </button>
          ) : (
            <Link
              href={primaryHref}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold shadow-[0_3px_0_#1E40AF] active:translate-y-0.5 transition"
            >
              {primaryLabel}
            </Link>
          )}

          {secondaryLabel && secondaryHref && (
            <Link
              href={secondaryHref}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition"
            >
              {secondaryLabel}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
