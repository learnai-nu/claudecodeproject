export function ResourceCardSkeleton() {
  return (
    <div className="bg-bg-card rounded-xl border border-white/10 p-6 animate-pulse">
      <div className="flex gap-4">
        <div className="flex-shrink-0 w-24 h-24 rounded-lg bg-bg-hover" />
        <div className="flex-grow space-y-3">
          <div className="flex justify-between">
            <div className="h-5 bg-bg-hover rounded w-3/4" />
            <div className="h-5 bg-bg-hover rounded w-16" />
          </div>
          <div className="h-4 bg-bg-hover rounded w-full" />
          <div className="h-4 bg-bg-hover rounded w-5/6" />
          <div className="flex gap-2">
            <div className="h-3 bg-bg-hover rounded w-20" />
            <div className="h-3 bg-bg-hover rounded w-16" />
            <div className="h-3 bg-bg-hover rounded w-14" />
          </div>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <div className="h-6 bg-bg-hover rounded-full w-16" />
        <div className="h-6 bg-bg-hover rounded-full w-20" />
      </div>
      <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
        <div className="h-10 bg-bg-hover rounded-lg w-24" />
        <div className="h-10 bg-bg-hover rounded-lg w-24" />
      </div>
    </div>
  );
}
