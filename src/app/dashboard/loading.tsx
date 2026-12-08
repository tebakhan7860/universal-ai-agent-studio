export default function DashboardLoading() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-2 border-b border-slate-200 dark:border-white/10 pb-6">
        <div className="h-5 w-36 rounded-full skeleton-shimmer" />
        <div className="h-8 w-64 rounded-xl skeleton-shimmer" />
        <div className="h-4 w-96 max-w-full rounded-lg skeleton-shimmer" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-4">
            <div className="h-3 w-20 rounded skeleton-shimmer mb-3" />
            <div className="h-7 w-14 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-44 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111113] p-5">
            <div className="h-5 w-24 rounded-full skeleton-shimmer mb-4" />
            <div className="h-5 w-44 rounded skeleton-shimmer mb-2" />
            <div className="h-10 w-full rounded skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}
