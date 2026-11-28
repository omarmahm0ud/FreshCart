"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import { productReviewSchema, type ProductReviewValues } from "@/lib/review.schema";

type Review = {
  _id?: string;
  review?: string;
  rating?: number;
  createdAt?: string;
  user?: { name?: string };
};
type Props = { productId: string; expectedCount?: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readReviews(payload: unknown): Review[] | null {
  if (Array.isArray(payload)) return payload.filter(isRecord) as Review[];
  if (!isRecord(payload)) return null;
  const data = payload.data;
  if (Array.isArray(data)) return data.filter(isRecord) as Review[];
  if (isRecord(data)) {
    if (Array.isArray(data.data)) return data.data.filter(isRecord) as Review[];
    if (Array.isArray(data.reviews)) return data.reviews.filter(isRecord) as Review[];
  }
  if (Array.isArray(payload.reviews)) return payload.reviews.filter(isRecord) as Review[];
  return null;
}

function messageFrom(payload: unknown, fallback: string) {
  return isRecord(payload) && typeof payload.message === "string" ? payload.message : fallback;
}

export function ProductReviews({ productId, expectedCount }: Props) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");
  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<ProductReviewValues>({
    mode: "all",
    resolver: zodResolver(productReviewSchema),
    defaultValues: { review: "", rating: 5 },
  });
  const reviewValue = watch("review");
  const ratingValue = watch("rating");

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(productId)}/reviews`, { cache: "no-store" });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) throw new Error(messageFrom(payload, "Could not load reviews."));
      const parsed = readReviews(payload);
      if (!parsed) throw new Error("The reviews API returned an unsupported response format.");
      setReviews(parsed);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load reviews.");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  // This effect starts an async request; state updates occur as the request resolves.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadReviews(); }, [loadReviews]);

  async function submitReview(values: ProductReviewValues) {
    setFormError("");
    setNotice("");
    setSubmitting(true);
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(productId)}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ review: values.review, rating: values.rating }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) throw new Error(messageFrom(payload, response.status === 401 ? "Please sign in to write a review." : "Your review could not be submitted."));
      reset({ review: "", rating: 5 });
      setNotice(messageFrom(payload, "Your review was submitted successfully."));
      await loadReviews();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Your review could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-lg font-bold">Customer Reviews</h2><p className="mt-1 text-sm text-muted-foreground">{expectedCount ?? reviews.length} ratings for this product</p></div>
        <div className="flex items-center gap-1 text-sm text-muted-foreground"><Star className="size-4 fill-amber-400 text-amber-400" /> Reviews are submitted to the store</div>
      </div>

      {loading ? <div className="rounded-xl border border-border p-6 text-center text-sm text-muted-foreground">Loading customer reviews…</div> : loadError ? <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"><p>{loadError}</p><button type="button" onClick={() => void loadReviews()} className="mt-3 font-semibold underline">Try again</button></div> : reviews.length === 0 ? <div className="rounded-xl border border-dashed border-border p-7 text-center text-sm text-muted-foreground">No written reviews are available for this product yet.</div> : <div className="divide-y divide-border rounded-xl border border-border">{reviews.map((item, index) => <article key={item._id ?? `${item.createdAt ?? "review"}-${index}`} className="p-5"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{item.user?.name || "FreshCart customer"}</p>{typeof item.createdAt === "string" && <time className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleDateString()}</time>}</div>{typeof item.rating === "number" && <div className="mt-2 flex items-center gap-1" aria-label={`${item.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} className={`size-3.5 ${i < item.rating! ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />)}</div>}{typeof item.review === "string" && <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.review}</p>}</article>)}</div>}

      <form onSubmit={handleSubmit(submitReview)} className="rounded-xl border border-border p-5 sm:p-6">
        <h3 className="font-bold">Write a Review</h3>
        <label className="mt-4 block text-sm font-medium" htmlFor="product-review-rating">Your rating</label>
        <div className="mt-2 flex items-center gap-1" id="product-review-rating">{[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" onClick={() => setValue("rating", value, { shouldDirty: true, shouldValidate: true })} aria-label={`Rate ${value} out of 5`} aria-pressed={ratingValue === value} className="rounded p-1 focus-visible:outline-2 focus-visible:outline-primary"><Star className={`size-6 ${value <= ratingValue ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} /></button>)}</div>
        <label htmlFor="product-review-text" className="mt-4 block text-sm font-medium">Your review</label>
        <textarea id="product-review-text" {...register("review")} maxLength={1000} rows={4} placeholder="Share your experience with this product…" className="mt-2 w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-muted-foreground">{reviewValue.length}/1000 characters</span><button type="submit" disabled={submitting} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Submitting…" : "Submit Review"}</button></div>
        {errors.review?.message && <p role="alert" className="mt-3 text-sm text-red-600">{errors.review.message}</p>}
        {formError && <p role="alert" className="mt-3 text-sm text-red-600">{formError}</p>}{notice && <p role="status" className="mt-3 text-sm text-emerald-700">{notice}</p>}
      </form>
    </div>
  );
}
