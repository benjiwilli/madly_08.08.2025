// Form validation utilities
import { DEAL_INTAKE_SECTIONS, crossFieldValidators } from './formSchema';

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateRequired = (value) => {
  return value !== null && value !== undefined && value.toString().trim() !== '';
};

export const validateNumber = (value, min = null, max = null) => {
  const num = parseFloat(value);
  if (isNaN(num)) return false;
  if (min !== null && num < min) return false;
  if (max !== null && num > max) return false;
  return true;
};

export const validateDate = (date) => {
  const dateObj = new Date(date);
  return dateObj instanceof Date && !isNaN(dateObj);
};

export const validateDealData = (dealData) => {
  const errors = {};

  if (!validateRequired(dealData.name)) {
    errors.name = 'Deal name is required';
  }

  if (!validateRequired(dealData.target_company)) {
    errors.target_company = 'Target company is required';
  }

  if (dealData.deal_size_usd && !validateNumber(dealData.deal_size_usd, 0)) {
    errors.deal_size_usd = 'Deal size must be a positive number';
  }

  if (dealData.expected_close_date && !validateDate(dealData.expected_close_date)) {
    errors.expected_close_date = 'Invalid date format';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateFinancialData = (financialData) => {
  const errors = {};

  if (!validateRequired(financialData.period_year)) {
    errors.period_year = 'Period year is required';
  }

  if (financialData.revenue && !validateNumber(financialData.revenue, 0)) {
    errors.revenue = 'Revenue must be a positive number';
  }

  if (financialData.ebitda && !validateNumber(financialData.ebitda)) {
    errors.ebitda = 'EBITDA must be a valid number';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Validation utilities for Deal Intake Wizard

const isEmpty = (v) => v === undefined || v === null || String(v).trim() === '';

export function validateField(field, value) {
  const errors = [];
  const rules = field.rules || [];

  for (const rule of rules) {
    switch (rule.type) {
      case 'required':
        if (isEmpty(value)) errors.push(rule.message || `${field.label} is required.`);
        break;
      case 'min':
        if (!isEmpty(value) && String(value).length < (rule.value || 0)) {
          errors.push(rule.message || `${field.label} must be at least ${rule.value} characters.`);
        }
        break;
      case 'number':
        if (!isEmpty(value) && isNaN(Number(value))) {
          errors.push(rule.message || `${field.label} must be a number.`);
        }
        break;
      case 'minValue':
        if (!isEmpty(value) && Number(value) < (rule.value ?? 0)) {
          errors.push(rule.message || `${field.label} must be at least ${rule.value}.`);
        }
        break;
      case 'email':
        if (!isEmpty(value)) {
          const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!re.test(String(value))) errors.push(rule.message || 'Enter a valid email');
        }
        break;
      case 'date':
        if (!isEmpty(value)) {
          const re = /^\d{4}-\d{2}-\d{2}$/;
          if (!re.test(String(value))) errors.push(rule.message || 'Enter date as YYYY-MM-DD');
        }
        break;
      default:
        break;
    }
  }
  return errors;
}

export function validateSection(sectionId, values) {
  const section = DEAL_INTAKE_SECTIONS.find((s) => s.id === sectionId);
  if (!section) return { fields: {}, hasErrors: false };
  const fieldErrors = {};
  for (const field of section.fields) {
    const errs = validateField(field, values[field.name]);
    if (errs.length) fieldErrors[field.name] = errs;
  }
  return { fields: fieldErrors, hasErrors: Object.keys(fieldErrors).length > 0 };
}

export function validateAll(values) {
  const sections = {};
  let errorCount = 0;
  for (const section of DEAL_INTAKE_SECTIONS) {
    const res = validateSection(section.id, values);
    sections[section.id] = res.fields;
    errorCount += Object.values(res.fields).reduce((n, a) => n + a.length, 0);
  }
  // Cross-field validation
  const crossErrors = [];
  for (const validator of crossFieldValidators) {
    const errs = validator(values) || [];
    crossErrors.push(...errs);
  }
  // Place cross-field errors into sections if possible
  for (const err of crossErrors) {
    const fieldName = err.field;
    const section = DEAL_INTAKE_SECTIONS.find((s) => s.fields.some((f) => f.name === fieldName));
    if (section) {
      sections[section.id] = sections[section.id] || {};
      sections[section.id][fieldName] = sections[section.id][fieldName] || [];
      sections[section.id][fieldName].push(err.message);
      errorCount += 1;
    }
  }
  return { sections, errorCount };
}

export function computeQualityScore(values) {
  // Simple scoring: percent of required fields filled and no errors
  const totalRequired = DEAL_INTAKE_SECTIONS.flatMap((s) => s.fields).filter((f) => f.required).length;
  const filledRequired = DEAL_INTAKE_SECTIONS
    .flatMap((s) => s.fields)
    .filter((f) => f.required && !isEmpty(values[f.name])).length;
  const completion = totalRequired ? filledRequired / totalRequired : 1;
  const { errorCount } = validateAll(values);
  const penalty = Math.min(1, errorCount / 10);
  // Weighted: 80% completion, 20% error penalty
  const score = Math.max(0, Math.min(1, completion * 0.8 + (1 - penalty) * 0.2));
  return Math.round(score * 100);
}