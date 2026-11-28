export default function ProductDetailsLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-8 sm:px-6">
      <div className="h-4 w-56 rounded bg-muted" />
      <div className="mt-7 grid gap-8 lg:grid-cols-2">
        <div className="aspect-square rounded-2xl bg-muted" />
        <div className="space-y-5 py-3">
          <div className="h-4 w-32 rounded bg-muted" />
          <div className="h-9 w-3/4 rounded bg-muted" />
          <div className="h-5 w-28 rounded bg-muted" />
          <div className="h-10 w-40 rounded bg-muted" />
          <div className="h-20 rounded bg-muted" />
          <div className="h-12 rounded bg-muted" />
          <div className="h-12 rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}
