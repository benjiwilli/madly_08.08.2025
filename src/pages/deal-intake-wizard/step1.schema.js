import { z } from 'zod';

export const Step1Schema = z.object({
  name: z.string().min(2, 'Deal name must be at least 2 characters'),
  target_company: z.string().min(2, 'Target company must be at least 2 characters'),
  location: z.string().optional(),
  deal_size_usd: z.string().min(1, 'Deal size is required'),
  expected_irr: z.string().optional(),
  equity_contribution: z.string().optional(),
  debt_financing: z.string().optional(),
  hold_period: z.string().optional(),
  expected_close_date: z.string().optional(),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  status: z.string().optional(),
  sector: z.string().min(1, 'Sector is required'),
  deal_type: z.string().optional(),
  source: z.string().min(1, 'Deal source is required'),
  priority: z.string().optional(),
});

export type Step1Data = z.infer<typeof Step1Schema>; 