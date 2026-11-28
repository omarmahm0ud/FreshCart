export default function SearchLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 pb-10 pt-7 sm:px-6">
      <div className="mb-6 h-3 w-36 rounded bg-muted" />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
        <div className="h-11 w-full rounded-lg bg-muted sm:max-w-md" />
        <div className="h-10 w-52 rounded-lg bg-muted" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        <div className="h-[620px] rounded-xl border border-border bg-muted/40" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="rounded-xl border border-border p-3">
              <div className="aspect-square rounded-lg bg-muted" />
              <div className="mt-4 h-3 w-2/3 rounded bg-muted" />
              <div className="mt-2 h-4 w-full rounded bg-muted" />
              <div className="mt-4 h-4 w-1/2 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
