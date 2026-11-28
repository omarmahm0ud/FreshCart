import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { SearchFilterPanel, SearchSortSelect } from "@/components/catalog/search-filter-panel";
import { getPublicResource } from "@/lib/api";
import type { Category, Product } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Search Results",
  description: "Find products across the FreshCart collection.",
};

const PAGE_SIZE = 8;
const quickPrices = [
  { label: "Under 500", min: "", max: "500" },
  { label: "Under 1K", min: "", max: "1000" },
  { label: "Under 5K", min: "", max: "5000" },
  { label: "Under 10K", min: "", max: "10000" },
];

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Brand = { _id: string; name: string };
type PaginationInfo = { currentPage?: number; numberOfPages?: number };
type ProductsResponse = {
  data?: Product[];
  results?: number;
  metadata?: PaginationInfo;
  paginationResult?: PaginationInfo;
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildSearchUrl(params: Record<string, string | string[] | undefined>, page: number) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === "page" || key === "q" || value === undefined || value === "") continue;
    if (Array.isArray(value)) value.forEach((entry) => query.append(key, entry));
    else query.set(key, value);
  }
  query.set("page", String(page));
  return `/search?${query.toString()}`;
}

export default async function SearchResultsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const keyword = first(params.keyword) ?? first(params.q) ?? "";
  const selectedBrand = first(params.brand) ?? "";
  const selectedCategories = Array.isArray(params["category[in]"])
    ? params["category[in]"]
    : params["category[in]"] ? [params["category[in]"] as string] : [];
  const minPrice = first(params["price[gte]"]) ?? "";
  const maxPrice = first(params["price[lte]"]) ?? "";
  const sort = first(params.sort) ?? "";
  const page = Math.max(1, Number(first(params.page) ?? "1") || 1);

  const query = new URLSearchParams({ limit: String(PAGE_SIZE), page: String(page) });
  if (keyword.trim()) query.set("keyword", keyword.trim());
  if (selectedBrand) query.set("brand", selectedBrand);
  if (minPrice) query.set("price[gte]", minPrice);
  if (maxPrice) query.set("price[lte]", maxPrice);
  if (sort) query.set("sort", sort);
  selectedCategories.forEach((id) => query.append("category[in]", id));

  const [productResponse, categoryResponse, brandResponse] = await Promise.all([
    getPublicResource<Product[]>(`/products?${query.toString()}`),
    getPublicResource<Category[]>("/categories?limit=20"),
    getPublicResource<Brand[]>("/brands?limit=30"),
  ]);

  const response = productResponse as ProductsResponse | null;
  const products = Array.isArray(response?.data) ? response.data : [];
  const categories = Array.isArray(categoryResponse?.data) ? categoryResponse.data : [];
  const brands = Array.isArray(brandResponse?.data) ? brandResponse.data : [];
  const pagination = response?.metadata ?? response?.paginationResult;
  const currentPage = pagination?.currentPage ?? page;
  const totalPages = pagination?.numberOfPages ?? Math.ceil((response?.results ?? products.length) / PAGE_SIZE);
  const hasRequestError = productResponse === null;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-5 sm:px-6 lg:pt-7">
      <nav aria-label="Breadcrumb" className="mb-5 text-xs text-muted-foreground">
        <ol className="flex items-center gap-2">
          <li><Link href="/" className="hover:text-primary">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-foreground">Search Results</li>
        </ol>
      </nav>

      <form action="/search" method="get" className="relative mb-5 w-full sm:max-w-[420px]">
        <label htmlFor="catalog-search" className="sr-only">Search for products</label>
        <input
          id="catalog-search"
          name="keyword"
          defaultValue={keyword}
          placeholder="Search for products..."
          className="h-11 w-full rounded-lg border border-border bg-background py-2 pl-4 pr-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
        {selectedCategories.map((id) => <input key={id} type="hidden" name="category[in]" value={id} />)}
        {selectedBrand && <input type="hidden" name="brand" value={selectedBrand} />}
        {minPrice && <input type="hidden" name="price[gte]" value={minPrice} />}
        {maxPrice && <input type="hidden" name="price[lte]" value={maxPrice} />}
        {sort && <input type="hidden" name="sort" value={sort} />}
        <button aria-label="Search" className="absolute right-1.5 top-1.5 flex size-8 items-center justify-center rounded-md bg-primary text-white hover:bg-primary/90">
          <Search className="size-4" />
        </button>
      </form>

      <div className="grid items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)] xl:gap-8">
        <SearchFilterPanel
          categories={categories}
          brands={brands}
          keyword={keyword}
          selectedCategories={selectedCategories}
          selectedBrand={selectedBrand}
          minPrice={minPrice}
          maxPrice={maxPrice}
          sort={sort}
          quickPriceLinks={quickPrices.map((range) => ({
            label: range.label,
            href: buildSearchUrl({ ...params, "price[gte]": range.min, "price[lte]": range.max }, 1),
          }))}
        />

        <section aria-label="Search results" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {hasRequestError ? "Products unavailable" : `Showing ${products.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–${(currentPage - 1) * PAGE_SIZE + products.length} of ${response?.results ?? products.length} products`}
            </p>
            <SearchSortSelect
              keyword={keyword}
              selectedCategories={selectedCategories}
              selectedBrand={selectedBrand}
              minPrice={minPrice}
              maxPrice={maxPrice}
              sort={sort}
            />
          </div>

          {hasRequestError ? (
            <div role="alert" className="rounded-xl border border-dashed border-border px-5 py-16 text-center">
              <h2 className="font-semibold">We couldn’t load search results</h2>
              <p className="mt-2 text-sm text-muted-foreground">Please try again in a moment.</p>
            </div>
          ) : products.length ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                {products.map((product) => <ProductCard key={product._id} product={product} variant="catalog" />)}
              </div>
              {totalPages > 1 && (
                <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-2">
                  {currentPage > 1 && <Link href={buildSearchUrl(params, currentPage - 1)} aria-label="Previous page" className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-primary hover:text-primary"><ChevronLeft className="size-4" /></Link>}
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
                    const startPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
                    const pageNumber = startPage + index;
                    return <Link key={pageNumber} href={buildSearchUrl(params, pageNumber)} aria-current={pageNumber === currentPage ? "page" : undefined} className={`flex size-9 items-center justify-center rounded-lg border text-sm font-semibold ${pageNumber === currentPage ? "border-primary bg-primary text-white" : "border-border text-muted-foreground hover:border-primary hover:text-primary"}`}>{pageNumber}</Link>;
                  })}
                  {currentPage < totalPages && <Link href={buildSearchUrl(params, currentPage + 1)} aria-label="Next page" className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-primary hover:text-primary"><ChevronRight className="size-4" /></Link>}
                </nav>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-border px-5 py-16 text-center">
              <Search className="mx-auto size-8 text-muted-foreground/60" />
              <h2 className="mt-3 font-semibold">No products found</h2>
              <p className="mt-2 text-sm text-muted-foreground">Try changing your search or removing some filters.</p>
              <Link href="/search" className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline">Clear search</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
