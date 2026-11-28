import * as z from "zod";

export const checkoutAddressSchema = z.object({
  city: z.string().trim().min(1, "City is required."),
  details: z.string().trim().min(5, "Please enter at least 5 characters for your street address."),
  phone: z.string().regex(/^01[0125][0-9]{8}$/, "Enter a valid 11-digit Egyptian mobile number."),
  postalCode: z.string(),
});
export type CheckoutAddressValues = z.infer<typeof checkoutAddressSchema>;
