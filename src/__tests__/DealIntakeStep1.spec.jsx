import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { jest } from '@jest/globals';
import DealIntakeWizard from '../pages/deal-intake-wizard';

// Mock dependencies
jest.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'test-user', name: 'Test User' },
    loading: false
  })
}));

jest.mock('../hooks/useDeals', () => ({
  useDeals: () => ({
    createDeal: jest.fn(),
    deals: [],
    loading: false
  })
}));

jest.mock('../components/ui/Toast', () => ({
  useToast: () => ({
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
    info: jest.fn()
  })
}));

jest.mock('../hooks/useSessionSecurity', () => ({
  useSessionSecurity: () => ({
    isSessionValid: true,
    refreshSession: jest.fn()
  })
}));

// Mock all the utility functions
jest.mock('../utils/ai-ml', () => ({
  recognizeFinancialPatterns: jest.fn(),
  predictDealOutcome: jest.fn(),
  advancedDealScoring: jest.fn(),
  generateAIInsights: jest.fn(),
  detectPatterns: jest.fn(),
  calculateConfidenceScore: jest.fn()
}));

jest.mock('../utils/marketDataService', () => ({
  default: {
    fetchMarketData: jest.fn()
  }
}));

jest.mock('../utils/advancedAIInsights', () => ({
  default: {
    generateInsights: jest.fn()
  }
}));

jest.mock('../services/dealIntakeApi', () => ({
  dealIntakeApi: {
    runAnalysis: jest.fn(),
    validate: jest.fn(),
    mapData: jest.fn()
  }
}));

const renderWithRouter = (component) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('Deal Intake Wizard Step 1 Validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('Next button is disabled when required fields are empty', async () => {
    renderWithRouter(<DealIntakeWizard />);
    
    // Wait for the form to load
    await waitFor(() => {
      expect(screen.getByText('Deal Name *')).toBeInTheDocument();
    });

    // Check that Next button is disabled initially
    const nextButton = screen.getByRole('button', { name: /next/i });
    expect(nextButton).toBeDisabled();
  });

  test('Next button is enabled when all required fields are filled', async () => {
    renderWithRouter(<DealIntakeWizard />);
    
    // Wait for the form to load
    await waitFor(() => {
      expect(screen.getByText('Deal Name *')).toBeInTheDocument();
    });

    // Fill in required fields
    const dealNameInput = screen.getByLabelText(/deal name/i);
    const targetCompanyInput = screen.getByLabelText(/target company/i);
    const descriptionInput = screen.getByLabelText(/description/i);
    const sourceInput = screen.getByLabelText(/deal source/i);

    fireEvent.change(dealNameInput, { target: { value: 'Test Deal' } });
    fireEvent.change(targetCompanyInput, { target: { value: 'Test Company' } });
    fireEvent.change(descriptionInput, { target: { value: 'This is a test description with sufficient length to meet the minimum requirement' } });
    fireEvent.change(sourceInput, { target: { value: 'Test Source' } });

    // Select required dropdown options
    const sectorSelect = screen.getByLabelText(/sector/i);
    const dealTypeSelect = screen.getByLabelText(/deal type/i);
    const prioritySelect = screen.getByLabelText(/priority/i);
    const statusSelect = screen.getByLabelText(/current status/i);

    fireEvent.change(sectorSelect, { target: { value: 'healthcare' } });
    fireEvent.change(dealTypeSelect, { target: { value: 'buyout' } });
    fireEvent.change(prioritySelect, { target: { value: 'medium' } });
    fireEvent.change(statusSelect, { target: { value: 'prospecting' } });

    // Fill in deal size
    const dealSizeInput = screen.getByLabelText(/deal size/i);
    fireEvent.change(dealSizeInput, { target: { value: '1000000' } });

    // Wait for validation to complete
    await waitFor(() => {
      const nextButton = screen.getByRole('button', { name: /next/i });
      expect(nextButton).not.toBeDisabled();
    });
  });

  test('Shows validation errors for empty required fields', async () => {
    renderWithRouter(<DealIntakeWizard />);
    
    // Wait for the form to load
    await waitFor(() => {
      expect(screen.getByText('Deal Name *')).toBeInTheDocument();
    });

    // Try to submit with empty fields
    const nextButton = screen.getByRole('button', { name: /next/i });
    fireEvent.click(nextButton);

    // Check for validation errors
    await waitFor(() => {
      expect(screen.getByText(/deal name must be at least 2 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/target company name must be at least 2 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/description must be at least 10 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/deal source is required/i)).toBeInTheDocument();
    });
  });

  test('Shows validation error for description that is too short', async () => {
    renderWithRouter(<DealIntakeWizard />);
    
    // Wait for the form to load
    await waitFor(() => {
      expect(screen.getByText('Deal Name *')).toBeInTheDocument();
    });

    // Fill in description with insufficient length
    const descriptionInput = screen.getByLabelText(/description/i);
    fireEvent.change(descriptionInput, { target: { value: 'Too short' } });

    // Wait for validation error
    await waitFor(() => {
      expect(screen.getByText(/description must be at least 10 characters/i)).toBeInTheDocument();
    });
  });

  test('Shows validation error for invalid deal size', async () => {
    renderWithRouter(<DealIntakeWizard />);
    
    // Wait for the form to load
    await waitFor(() => {
      expect(screen.getByText('Deal Name *')).toBeInTheDocument();
    });

    // Fill in invalid deal size
    const dealSizeInput = screen.getByLabelText(/deal size/i);
    fireEvent.change(dealSizeInput, { target: { value: '-1000' } });

    // Wait for validation error
    await waitFor(() => {
      expect(screen.getByText(/deal size must be a positive number/i)).toBeInTheDocument();
    });
  });

  test('Shows validation error for invalid IRR', async () => {
    renderWithRouter(<DealIntakeWizard />);
    
    // Wait for the form to load
    await waitFor(() => {
      expect(screen.getByText('Deal Name *')).toBeInTheDocument();
    });

    // Fill in invalid IRR
    const irrInput = screen.getByLabelText(/expected irr/i);
    fireEvent.change(irrInput, { target: { value: '150' } });

    // Wait for validation error
    await waitFor(() => {
      expect(screen.getByText(/irr must be between 0% and 100%/i)).toBeInTheDocument();
    });
  });

  test('Required fields are marked with asterisk', async () => {
    renderWithRouter(<DealIntakeWizard />);
    
    // Wait for the form to load
    await waitFor(() => {
      expect(screen.getByText('Deal Name *')).toBeInTheDocument();
      expect(screen.getByText('Target Company *')).toBeInTheDocument();
      expect(screen.getByText('Sector *')).toBeInTheDocument();
      expect(screen.getByText('Deal Type *')).toBeInTheDocument();
      expect(screen.getByText('Priority *')).toBeInTheDocument();
      expect(screen.getByText('Deal Size (USD) *')).toBeInTheDocument();
      expect(screen.getByText('Current Status *')).toBeInTheDocument();
      expect(screen.getByText('Deal Source *')).toBeInTheDocument();
      expect(screen.getByText('Description *')).toBeInTheDocument();
    });
  });
});