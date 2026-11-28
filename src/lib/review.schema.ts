import * as z from "zod";

export const productReviewSchema = z.object({
  review: z.string().trim().min(1, "Write a few words about this product first.").max(1000, "Your review must be 1000 characters or fewer."),
  rating: z.number().int().min(1).max(5),
});

export type ProductReviewValues = z.infer<typeof productReviewSchema>;
