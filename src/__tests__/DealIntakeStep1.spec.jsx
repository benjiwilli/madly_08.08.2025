import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

import DealIntakeWizard from '../pages/deal-intake-wizard';

// Mock dependencies
jest.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'test-user', name: 'Test User' },
    isAuthenticated: true,
  }),
}));

jest.mock('../hooks/useDeals', () => ({
  useDeals: () => ({
    createDeal: jest.fn(),
    deals: [],
    loading: false,
  }),
}));

jest.mock('../components/ui/Toast', () => ({
  useToast: () => ({
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
    info: jest.fn(),
  }),
}));

jest.mock('../hooks/useSessionSecurity', () => ({
  useSessionSecurity: () => ({
    isSessionValid: true,
    refreshSession: jest.fn(),
  }),
}));

// Mock supabase to avoid import.meta issues
jest.mock('../utils/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => Promise.resolve({ data: [], error: null })),
      insert: jest.fn(() => Promise.resolve({ data: [], error: null })),
      update: jest.fn(() => Promise.resolve({ data: [], error: null })),
      delete: jest.fn(() => Promise.resolve({ data: [], error: null })),
    })),
  },
}));

// Mock other dependencies
jest.mock('../utils/formSchema', () => ({
  DEAL_INTAKE_SECTIONS: [],
  defaultValues: {},
}));

jest.mock('../utils/validation', () => ({
  validateAll: jest.fn(() => Promise.resolve({})),
  validateSection: jest.fn(() => ({ fields: {} })),
  computeQualityScore: jest.fn(() => 0),
}));

jest.mock('../hooks/useAutosaveForm', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    saveDraft: jest.fn(),
    loadDraft: jest.fn(),
  })),
}));

jest.mock('../api/dealIntakeService', () => ({
  saveDraftToServer: jest.fn(() => Promise.resolve()),
  loadDraftFromServer: jest.fn(() => Promise.resolve({})),
}));

// Mock env.js to avoid import.meta issues
jest.mock('../utils/env', () => ({
  getEnvVar: jest.fn(() => 'test-value'),
}));

// Mock openRouterService
jest.mock('../services/openRouterService', () => ({
  __esModule: true,
  default: {
    initialize: jest.fn(() => Promise.resolve(true)),
  },
}));

// Mock ai-ml utils
jest.mock('../utils/ai-ml', () => ({
  __esModule: true,
  recognizeFinancialPatterns: jest.fn(() => Promise.resolve({})),
  predictDealOutcome: jest.fn(() => Promise.resolve({})),
  advancedDealScoring: jest.fn(() => Promise.resolve({})),
  generateAIInsights: jest.fn(() => Promise.resolve([])),
  detectPatterns: jest.fn(() => Promise.resolve({})),
  calculateConfidenceScore: jest.fn(() => Promise.resolve(0)),
}));

describe('Deal Intake Step 1 Validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should disable Next button when required fields are empty', () => {
    render(
      <BrowserRouter>
        <DealIntakeWizard />
      </BrowserRouter>
    );

    // Check that Next button is disabled initially
    const nextButton = screen.getByRole('button', { name: /next/i });
    expect(nextButton).toBeDisabled();
  });

  it('should show validation errors for missing required fields', async () => {
    render(
      <BrowserRouter>
        <DealIntakeWizard />
      </BrowserRouter>
    );

    // Check that error messages are shown for empty required fields
    await waitFor(() => {
      expect(screen.getByText(/deal source is required/i)).toBeInTheDocument();
      expect(screen.getByText(/description must be at least 10 characters/i)).toBeInTheDocument();
    });
  });

  it('should show error message for description when too short', async () => {
    render(
      <BrowserRouter>
        <DealIntakeWizard />
      </BrowserRouter>
    );

    const descriptionTextarea = screen.getByLabelText(/description/i);
    
    // Enter a short description
    fireEvent.change(descriptionTextarea, { target: { value: 'Short' } });
    fireEvent.blur(descriptionTextarea);

    // Check for error message
    await waitFor(() => {
      expect(screen.getByText(/description must be at least 10 characters/i)).toBeInTheDocument();
    });
  });

  it('should show error message for source when empty', async () => {
    render(
      <BrowserRouter>
        <DealIntakeWizard />
      </BrowserRouter>
    );

    const sourceInput = screen.getByLabelText(/deal source/i);
    
    // Enter and then clear the source field
    fireEvent.change(sourceInput, { target: { value: 'Test Source' } });
    fireEvent.change(sourceInput, { target: { value: '' } });
    fireEvent.blur(sourceInput);

    // Check for error message
    await waitFor(() => {
      expect(screen.getByText(/deal source is required/i)).toBeInTheDocument();
    });
  });

  it('should mark required fields with asterisk', () => {
    render(
      <BrowserRouter>
        <DealIntakeWizard />
      </BrowserRouter>
    );

    // Check that required fields are marked with asterisk
    expect(screen.getByText(/deal name \*/i)).toBeInTheDocument();
    expect(screen.getByText(/target company \*/i)).toBeInTheDocument();
    expect(screen.getByText(/description \*/i)).toBeInTheDocument();
    expect(screen.getByText(/deal source \*/i)).toBeInTheDocument();
  });
}); 