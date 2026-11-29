function TopBarSkeleton() {
  return (
    <div className="shrink-0 rounded-3xl sm:rounded-full bg-white border-2 border-slate-200 px-4 py-2.5 flex items-center justify-between gap-2 animate-pulse">
      <div className="flex items-center gap-2.5">
        <div className="h-8 w-8 rounded-full bg-slate-200" />
        <div className="h-4 w-28 rounded bg-slate-200" />
        <div className="h-5 w-20 rounded-full bg-blue-100" />
      </div>
      <div className="flex items-center gap-2">
        <div className="h-7 w-24 rounded-full bg-amber-100" />
        <div className="h-7 w-16 rounded-full bg-slate-200" />
      </div>
    </div>
  );
}

export function StudentSkeleton() {
  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-[#F7F9FC]">
      <div className="flex-1 min-h-0 flex flex-col max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3 pb-3 gap-3.5">
        <TopBarSkeleton />
        <div className="flex-1 min-h-0 flex flex-row gap-4 animate-pulse">
          <aside className="w-[260px] sm:w-[275px] md:w-[300px] lg:w-[360px] shrink-0 rounded-[24px] bg-[#16222B] p-5 flex flex-col items-center justify-between">
            <div className="w-full flex items-center justify-between">
              <div className="h-10 w-36 rounded-xl bg-[#1F2F3D]" />
              <div className="h-5 w-14 rounded-full bg-emerald-500/20" />
            </div>
            <div className="h-44 w-44 rounded-full border-[14px] border-[#1F2F3D]" />
            <div className="w-full space-y-2.5">
              <div className="h-10 w-full rounded-xl bg-[#1F2F3D]" />
              <div className="h-11 w-full rounded-2xl bg-blue-600/50" />
            </div>
          </aside>
          <main className="flex-1 min-w-0 grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <div className="h-64 rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-5 space-y-3">
              <div className="h-5 w-40 rounded bg-slate-200" />
              <div className="h-14 w-full rounded-2xl bg-slate-100" />
              <div className="h-14 w-full rounded-2xl bg-slate-100" />
            </div>
            <div className="h-64 rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-5 space-y-3">
              <div className="h-5 w-40 rounded bg-slate-200" />
              <div className="h-36 w-full rounded-2xl bg-slate-100" />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export function RewardsSkeleton() {
  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-[#F7F9FC]">
      <div className="flex-1 min-h-0 flex flex-col max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3 pb-3 gap-3.5 animate-pulse">
        <TopBarSkeleton />
        <div className="h-28 rounded-[24px] bg-[#16222B] p-5 flex items-center justify-between gap-4">
          <div className="h-12 w-48 rounded-xl bg-[#1F2F3D]" />
          <div className="h-12 w-64 rounded-xl bg-[#1F2F3D] hidden lg:block" />
          <div className="h-12 w-56 rounded-xl bg-[#1F2F3D]" />
        </div>
        <div className="rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-5 space-y-4">
          <div className="h-5 w-48 rounded bg-slate-200" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="h-20 rounded-2xl bg-slate-100" />
            <div className="h-20 rounded-2xl bg-slate-100" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ParentSkeleton() {
  return (
    <div className="min-h-screen bg-[#F7F9FC] pb-12">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 space-y-5 animate-pulse">
        <TopBarSkeleton />
        <div className="h-28 rounded-[24px] bg-[#16222B] p-6 flex items-center justify-between gap-4">
          <div className="h-12 w-56 rounded-xl bg-[#1F2F3D]" />
          <div className="h-12 w-60 rounded-xl bg-[#1F2F3D]" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="h-72 rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-5" />
          <div className="h-72 rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-5" />
          <div className="h-72 rounded-[22px] bg-white border border-slate-200/80 shadow-sm p-5" />
        </div>
      </div>
    </div>
  );
}
