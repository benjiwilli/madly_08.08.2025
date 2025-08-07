import { z } from 'zod';

// Step 1 validation schema for Deal Intake Wizard
export const Step1Schema = z.object({
  name: z.string()
    .min(2, 'Deal name must be at least 2 characters')
    .max(100, 'Deal name must be less than 100 characters'),
  
  target_company: z.string()
    .min(2, 'Target company name must be at least 2 characters')
    .max(100, 'Target company name must be less than 100 characters'),
  
  location: z.string()
    .min(2, 'Location must be at least 2 characters')
    .max(100, 'Location must be less than 100 characters')
    .optional(),
  
  sector: z.string()
    .min(1, 'Please select a sector'),
  
  deal_type: z.string()
    .min(1, 'Please select a deal type'),
  
  priority: z.string()
    .min(1, 'Please select a priority level'),
  
  deal_size_usd: z.string()
    .min(1, 'Deal size is required')
    .refine((val) => {
      const num = parseFloat(val);
      return !isNaN(num) && num > 0;
    }, 'Deal size must be a positive number'),
  
  expected_irr: z.string()
    .optional()
    .refine((val) => {
      if (!val) return true; // Optional field
      const num = parseFloat(val);
      return !isNaN(num) && num >= 0 && num <= 100;
    }, 'IRR must be between 0% and 100%'),
  
  equity_contribution: z.string()
    .optional()
    .refine((val) => {
      if (!val) return true; // Optional field
      const num = parseFloat(val);
      return !isNaN(num) && num >= 0;
    }, 'Equity contribution must be a positive number'),
  
  debt_financing: z.string()
    .optional()
    .refine((val) => {
      if (!val) return true; // Optional field
      const num = parseFloat(val);
      return !isNaN(num) && num >= 0;
    }, 'Debt financing must be a positive number'),
  
  hold_period: z.string()
    .optional()
    .refine((val) => {
      if (!val) return true; // Optional field
      const num = parseFloat(val);
      return !isNaN(num) && num > 0 && num <= 50;
    }, 'Hold period must be between 1 and 50 years'),
  
  expected_close_date: z.string()
    .optional()
    .refine((val) => {
      if (!val) return true; // Optional field
      const date = new Date(val);
      return !isNaN(date.getTime());
    }, 'Please enter a valid date'),
  
  status: z.string()
    .min(1, 'Please select a status'),
  
  source: z.string()
    .min(2, 'Deal source is required (minimum 2 characters)')
    .max(200, 'Deal source must be less than 200 characters'),
  
  description: z.string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be less than 1000 characters'),
});

// TypeScript type for Step 1 data (for reference)
// export type Step1Data = z.infer<typeof Step1Schema>;

// Validation function for Step 1
export const validateStep1 = (data) => {
  try {
    Step1Schema.parse(data);
    return { isValid: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = {};
      error.errors.forEach((err) => {
        const field = err.path[0];
        errors[field] = err.message;
      });
      return { isValid: false, errors };
    }
    return { isValid: false, errors: { general: 'Validation failed' } };
  }
};

// Get required fields for Step 1
export const getRequiredFields = () => {
  return ['name', 'target_company', 'sector', 'deal_type', 'priority', 'deal_size_usd', 'status', 'source', 'description'];
};

// Check if all required fields are filled
export const isStep1Complete = (data) => {
  const requiredFields = getRequiredFields();
  return requiredFields.every(field => {
    const value = data[field];
    return value && String(value).trim().length > 0;
  });
};