import * as z from "zod";

const passwordSchema = z.string().min(1, "Password is required.");

export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z.email("Enter a valid email address."),
  password: passwordSchema,
  rePassword: z.string().min(1, "Please confirm your password."),
  phone: z.string().trim().min(1, "Phone number is required."),
}).refine((values) => values.password === values.rePassword, {
  message: "Passwords do not match.",
  path: ["rePassword"],
});
export type RegisterFormValues = z.infer<typeof registerSchema>;

export const forgotEmailSchema = z.object({ email: z.email("Enter a valid email address.") });
export const resetCodeSchema = z.object({ resetCode: z.string().trim().min(1, "Reset code is required.") });
export const resetPasswordSchema = z.object({
  newPassword: passwordSchema,
  confirmPassword: z.string().min(1, "Please confirm your password."),
}).refine((values) => values.newPassword === values.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});
