export default function AdminLoading() {
  return (
    <div className="min-h-screen w-full bg-[#FAFBFD] dark:bg-[#09090B]">
      <div className="h-14 border-b border-slate-200 dark:border-white/10 bg-white dark:bg-zinc-950" />
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-8 w-64 rounded-xl skeleton-shimmer" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-4">
              <div className="h-3 w-24 rounded skeleton-shimmer mb-3" />
              <div className="h-7 w-16 rounded skeleton-shimmer" />
            </div>
          ))}
        </div>
        <div className="h-72 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113]" />
      </div>
    </div>
  );
}
