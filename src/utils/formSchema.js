// Centralized form schema for Deal Intake Wizard
// Defines sections, fields, labels, placeholders, help, rules, and cross-field validators

export const DEAL_INTAKE_SECTIONS = [
  {
    id: 'basicInfo',
    title: 'Basic Information',
    description: 'Provide the core details about the deal.',
    fields: [
      {
        name: 'dealName',
        label: 'Deal Name',
        type: 'text',
        placeholder: 'e.g., Series A Financing for Acme Co.',
        help: 'A short, descriptive title for this deal.',
        required: true,
        rules: [{ type: 'required', message: 'Deal name is required.' }, { type: 'min', value: 3, message: 'Deal name must be at least 3 characters.' }],
      },
      {
        name: 'dealType',
        label: 'Deal Type',
        type: 'select',
        options: ['Debt', 'Equity', 'M&A', 'Other'],
        placeholder: 'Select a deal type',
        help: 'Choose the primary classification for this deal.',
        required: true,
        rules: [{ type: 'required', message: 'Deal type is required.' }],
      },
      {
        name: 'closeDate',
        label: 'Target Close Date',
        type: 'date',
        placeholder: 'YYYY-MM-DD',
        help: 'Estimated date when the deal is expected to close.',
        required: false,
        rules: [{ type: 'date', message: 'Enter a valid date in YYYY-MM-DD format.' }],
      },
    ],
  },
  {
    id: 'parties',
    title: 'Parties',
    description: 'Identify the key parties involved in this deal.',
    fields: [
      {
        name: 'sponsor',
        label: 'Sponsor/Lead',
        type: 'text',
        placeholder: 'e.g., Big Capital Partners',
        help: 'Primary sponsor or lead investor/party.',
        required: true,
        rules: [{ type: 'required', message: 'Sponsor/Lead is required.' }],
      },
      {
        name: 'counterparty',
        label: 'Counterparty',
        type: 'text',
        placeholder: 'e.g., Acme Co.',
        help: 'Counterparty organization involved in the deal.',
        required: true,
        rules: [{ type: 'required', message: 'Counterparty is required.' }],
      },
      {
        name: 'contactEmail',
        label: 'Primary Contact Email',
        type: 'email',
        placeholder: 'name@company.com',
        help: 'We’ll use this for follow-ups regarding the deal.',
        required: true,
        rules: [
          { type: 'required', message: 'Primary contact email is required.' },
          { type: 'email', message: 'Enter a valid email address.' },
        ],
      },
    ],
  },
  {
    id: 'financials',
    title: 'Financials',
    description: 'Provide headline financial metrics.',
    fields: [
      {
        name: 'dealSize',
        label: 'Deal Size (USD)',
        type: 'number',
        placeholder: 'e.g., 25000000',
        help: 'Total size of the deal in USD (numbers only).',
        required: true,
        rules: [
          { type: 'required', message: 'Deal size is required.' },
          { type: 'minValue', value: 1, message: 'Deal size must be a positive number.' },
        ],
      },
      {
        name: 'ebitda',
        label: 'EBITDA (USD)',
        type: 'number',
        placeholder: 'e.g., 5000000',
        help: 'Latest annual EBITDA figure.',
        required: false,
        rules: [{ type: 'number', message: 'EBITDA must be a number.' }],
      },
      {
        name: 'revenue',
        label: 'Revenue (USD)',
        type: 'number',
        placeholder: 'e.g., 30000000',
        help: 'Latest annual revenue figure.',
        required: false,
        rules: [{ type: 'number', message: 'Revenue must be a number.' }],
      },
    ],
  },
];

// Cross-field validators. Each receives full values and returns array of errors
export const crossFieldValidators = [
  (values) => {
    const errors = [];
    // If dealType is 'Debt', require dealSize >= 100000
    if (values.dealType === 'Debt' && values.dealSize && Number(values.dealSize) < 100000) {
      errors.push({ field: 'dealSize', message: 'Debt deals must be at least $100,000.' });
    }
    return errors;
  },
  (values) => {
    const errors = [];
    // If EBITDA provided, revenue should be >= EBITDA
    if (
      values.ebitda != null && values.ebitda !== '' &&
      values.revenue != null && values.revenue !== '' &&
      Number(values.revenue) < Number(values.ebitda)
    ) {
      errors.push({ field: 'revenue', message: 'Revenue should be greater than or equal to EBITDA.' });
    }
    return errors;
  },
];

export const defaultValues = DEAL_INTAKE_SECTIONS.reduce((acc, section) => {
  section.fields.forEach((f) => {
    acc[f.name] = '';
  });
  return acc;
}, {});

// Helpers for wizard UI state (progress chips, ids)
export const getSectionRequiredCount = (sectionId) => {
  const section = DEAL_INTAKE_SECTIONS.find((s) => s.id === sectionId);
  if (!section) return 0;
  return section.fields.filter((f) => !!f.required).length;
};

export const getSectionCompletedCount = (sectionId, values) => {
  const section = DEAL_INTAKE_SECTIONS.find((s) => s.id === sectionId);
  if (!section) return 0;
  const isEmpty = (v) => v === undefined || v === null || String(v).trim() === '';
  return section.fields.filter((f) => f.required && !isEmpty(values?.[f.name])).length;
};

export const fieldInputId = (fieldName) => `input-${fieldName}`;
export const fieldErrorId = (fieldName) => `error-${fieldName}`;
export const sectionHeaderId = (sectionId) => `section-header-${sectionId}`;
export const sectionPanelId = (sectionId) => `section-panel-${sectionId}`;
