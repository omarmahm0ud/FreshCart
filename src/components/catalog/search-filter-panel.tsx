"use client";

import Link from "next/link";
import type { ChangeEvent } from "react";
import type { Category } from "@/types/catalog";

type Brand = { _id: string; name: string };
type Props = {
  categories: Category[];
  brands: Brand[];
  keyword: string;
  selectedCategories: string[];
  selectedBrand: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
  quickPriceLinks: { label: string; href: string }[];
};

export function SearchFilterPanel({
  categories,
  brands,
  keyword,
  selectedCategories,
  selectedBrand,
  minPrice,
  maxPrice,
  sort,
  quickPriceLinks,
}: Props) {
  function submitOnChange(event: ChangeEvent<HTMLInputElement>) {
    event.currentTarget.form?.requestSubmit();
  }

  return (
    <aside className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <form action="/search" method="get" className="space-y-5">
        {keyword && <input type="hidden" name="keyword" value={keyword} />}
        {sort && <input type="hidden" name="sort" value={sort} />}
        <fieldset>
          <legend className="mb-3 text-sm font-bold">Categories</legend>
          <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
            {categories.map((category) => (
              <label key={category._id} className="flex cursor-pointer items-center gap-2.5 text-xs text-muted-foreground hover:text-foreground">
                <input type="checkbox" name="category[in]" value={category._id} defaultChecked={selectedCategories.includes(category._id)} onChange={submitOnChange} className="size-3.5 rounded border-border accent-[#079447]" />
                <span>{category.name}</span>
              </label>
            ))}
            {!categories.length && <p className="text-xs text-muted-foreground">Categories are unavailable.</p>}
          </div>
        </fieldset>

        <fieldset className="border-t border-border pt-4">
          <legend className="mb-3 text-sm font-bold">Price Range</legend>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[11px] text-muted-foreground">Min (EGP)
              <input name="price[gte]" inputMode="numeric" type="number" min="0" defaultValue={minPrice} placeholder="0" onBlur={(event) => event.currentTarget.form?.requestSubmit()} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.form?.requestSubmit(); }} className="mt-1 h-9 w-full rounded-md border border-border bg-background px-2 text-xs text-foreground outline-none focus:border-primary" />
            </label>
            <label className="text-[11px] text-muted-foreground">Max (EGP)
              <input name="price[lte]" inputMode="numeric" type="number" min="0" defaultValue={maxPrice} placeholder="No limit" onBlur={(event) => event.currentTarget.form?.requestSubmit()} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.form?.requestSubmit(); }} className="mt-1 h-9 w-full rounded-md border border-border bg-background px-2 text-xs text-foreground outline-none focus:border-primary" />
            </label>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {quickPriceLinks.map((range) => (
              <Link key={range.label} href={range.href} className="rounded-md border border-border px-2 py-2 text-center text-[11px] text-muted-foreground transition hover:border-primary hover:text-primary">{range.label}</Link>
            ))}
          </div>
        </fieldset>

        <fieldset className="border-t border-border pt-4">
          <legend className="mb-3 text-sm font-bold">Brands</legend>
          <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
            {brands.map((brand) => (
              <label key={brand._id} className="flex cursor-pointer items-center gap-2.5 text-xs text-muted-foreground hover:text-foreground">
                <input type="checkbox" name="brand" value={brand._id} checked={selectedBrand === brand._id} onChange={submitOnChange} className="size-3.5 rounded border-border accent-[#079447]" />
                <span>{brand.name}</span>
              </label>
            ))}
            {!brands.length && <p className="text-xs text-muted-foreground">Brands are unavailable.</p>}
          </div>
        </fieldset>
      </form>
    </aside>
  );
}

export function SearchSortSelect({
  keyword,
  selectedCategories,
  selectedBrand,
  minPrice,
  maxPrice,
  sort,
}: Omit<Props, "categories" | "brands" | "quickPriceLinks">) {
  return (
    <form action="/search" method="get" className="flex items-center gap-2 text-xs">
      {keyword && <input type="hidden" name="keyword" value={keyword} />}
      {selectedCategories.map((id) => <input key={id} type="hidden" name="category[in]" value={id} />)}
      {selectedBrand && <input type="hidden" name="brand" value={selectedBrand} />}
      {minPrice && <input type="hidden" name="price[gte]" value={minPrice} />}
      {maxPrice && <input type="hidden" name="price[lte]" value={maxPrice} />}
      <label htmlFor="sort" className="whitespace-nowrap text-muted-foreground">Sort by:</label>
      <select id="sort" name="sort" defaultValue={sort} onChange={(event) => event.currentTarget.form?.requestSubmit()} className="h-9 min-w-28 rounded-md border border-border bg-background px-2 text-xs outline-none focus:border-primary">
        <option value="">Relevance</option>
        <option value="price">Price: Low to High</option>
        <option value="-price">Price: High to Low</option>
      </select>
    </form>
  );
}
