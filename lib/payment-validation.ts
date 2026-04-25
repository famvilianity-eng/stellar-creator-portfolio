import { z } from 'zod';

// Stellar address validation: starts with 'G' and is 56 characters
const stellarAddressSchema = z
  .string()
  .min(1, 'Stellar address is required')
  .regex(/^G[A-Z2-7]{54}$/, 'Invalid Stellar address format');

export const paymentFlowSchema = z.object({
  recipientAddress: stellarAddressSchema,
  amount: z
    .number()
    .min(0.0001, 'Amount must be at least 0.0001 XLM')
    .max(922337203685.4775, 'Amount exceeds maximum'),
  memo: z
    .string()
    .max(28, 'Memo must be 28 characters or less')
    .optional()
    .or(z.literal('')),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(500, 'Description must be 500 characters or less'),
});

export type PaymentFlowData = z.infer<typeof paymentFlowSchema>;

export const validatePaymentFlow = (data: unknown): { valid: boolean; errors?: Record<string, string> } => {
  try {
    paymentFlowSchema.parse(data);
    return { valid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        const path = err.path.join('.');
        errors[path] = err.message;
      });
      return { valid: false, errors };
    }
    return { valid: false, errors: { general: 'Validation failed' } };
  }
};
