export default function ProductsLoading() {
  return (
    <div>
      <div className="h-36 animate-pulse bg-emerald-600 sm:h-40" />
      <section
        aria-label="Loading products"
        aria-busy="true"
        className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-8 sm:grid-cols-3 sm:gap-4 sm:px-6 lg:grid-cols-4 xl:grid-cols-5"
      >
        {Array.from({ length: 10 }, (_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-xl border border-border p-3 sm:p-4"
          >
            <div className="aspect-square animate-pulse rounded-lg bg-muted" />
            <div className="mt-4 h-3 w-1/3 animate-pulse rounded bg-muted" />
            <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-muted" />
            <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </section>
    </div>
  );
}
