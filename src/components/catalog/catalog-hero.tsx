import Link from "next/link";
import { ChevronRight, Layers3, Tag } from "lucide-react";

type CatalogHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  tone?: "green" | "purple";
  icon?: "categories" | "brands";
};

export function CatalogHero({ eyebrow, title, description, tone = "green", icon }: CatalogHeroProps) {
  const gradient = tone === "purple"
    ? "from-[#8b35e8] to-[#a855f7]"
    : "from-[#079447] to-[#19c765]";

  return (
    <section className={`bg-gradient-to-r ${gradient} text-white`}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-white/80">
          <Link href="/" className="hover:text-white">Home</Link>
          <ChevronRight className="size-3" aria-hidden="true" />
          <span aria-current="page" className="font-medium text-white">{eyebrow}</span>
        </nav>
        <div className="flex items-center gap-3 sm:gap-4">
          {icon && (
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/20 shadow-sm ring-1 ring-white/15 sm:size-11" aria-hidden="true">
              {icon === "categories" ? <Layers3 className="size-5 sm:size-6" /> : <Tag className="size-5 sm:size-6" />}
            </span>
          )}
          <div>
            <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
            <p className="mt-1 text-xs text-white/85 sm:text-sm">{description}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
