import * as z from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z.email("Enter a valid email address."),
  phone: z.string().trim().min(1, "Phone number is required."),
});
export type ProfileFormValues = z.infer<typeof profileSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  password: z.string().min(6, "Your new password must be at least 6 characters."),
  rePassword: z.string().min(6, "Please confirm your new password."),
}).refine((values) => values.password === values.rePassword, {
  message: "New passwords do not match.",
  path: ["rePassword"],
});
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
