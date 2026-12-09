import { z } from 'zod';

const strongPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must be at most 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/\d/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

export const registerSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
      email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
      phone: z
        .string()
        .trim()
        .max(24, 'Phone number is too long')
        .optional()
        .or(z.literal('')),
      password: strongPasswordSchema,
      confirmPassword: z.string().min(1, 'Please confirm your password'),
      acceptedTerms: z.literal(true, {
        errorMap: () => ({ message: 'You must accept the terms and conditions' })
      })
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword']
    })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
    password: z.string().min(1, 'Password is required'),
    rememberMe: z.boolean().optional().default(false)
  })
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Please enter a valid email address').toLowerCase()
  })
});

export const resetPasswordSchema = z.object({
  body: z
    .object({
      token: z.string().trim().min(10, 'Reset token is invalid or missing'),
      password: strongPasswordSchema,
      confirmPassword: z.string().min(1, 'Please confirm your new password')
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword']
    })
});

export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().trim().min(10, 'Verification token is invalid or missing')
  })
});

export const resendVerificationSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Please enter a valid email address').toLowerCase()
  })
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    phone: z
      .string()
      .trim()
      .max(24, 'Phone number is too long')
      .optional()
      .or(z.literal(''))
  })
});

export const changePasswordSchema = z.object({
  body: z
    .object({
      currentPassword: z.string().min(1, 'Current password is required'),
      newPassword: strongPasswordSchema,
      confirmNewPassword: z.string().min(1, 'Please confirm your new password')
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
      message: 'New passwords do not match',
      path: ['confirmNewPassword']
    })
});
