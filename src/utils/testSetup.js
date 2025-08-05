// Test setup utilities for CPP DealLab
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

// Mock Supabase client for testing
export const mockSupabaseClient = {
  auth: {
    getSession: jest.fn(),
    signIn: jest.fn(),
    signOut: jest.fn(),
    onAuthStateChange: jest.fn(),
  },
  from: jest.fn(() => ({
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    single: jest.fn().mockReturnThis(),
    then: jest.fn().mockResolvedValue({ data: [], error: null }),
  })),
  storage: {
    from: jest.fn(() => ({
      upload: jest.fn().mockResolvedValue({ data: null, error: null }),
      download: jest.fn().mockResolvedValue({ data: null, error: null }),
      remove: jest.fn().mockResolvedValue({ data: null, error: null }),
    })),
  },
};

// Mock environment variables for testing
export const mockEnvVars = {
  VITE_SUPABASE_URL: 'https://test.supabase.co',
  VITE_SUPABASE_ANON_KEY: 'test-anon-key',
      VITE_APP_NAME: 'mad lab Test',
  VITE_APP_ENV: 'test',
};

// Create test store
export const createTestStore = (preloadedState = {}) => {
  return configureStore({
    reducer: {
      // Add your reducers here
    },
    preloadedState,
  });
};

// Custom render function with providers
export const renderWithProviders = (
  ui,
  {
    preloadedState = {},
    store = createTestStore(preloadedState),
    ...renderOptions
  } = {}
) => {
  const Wrapper = ({ children }) => {
    return (
      <Provider store={store}>
        <BrowserRouter>
          {children}
        </BrowserRouter>
      </Provider>
    );
  };

  return {
    store,
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  };
};

// Mock data generators
export const mockDealData = (overrides = {}) => ({
  id: 'deal-123',
  name: 'Test Deal',
  status: 'prospecting',
  target_company: 'Test Company',
  deal_size: 1000000,
  created_at: '2025-01-31T00:00:00Z',
  updated_at: '2025-01-31T00:00:00Z',
  ...overrides,
});

export const mockUserData = (overrides = {}) => ({
  id: 'user-123',
  email: 'test@example.com',
  role: 'analyst',
  first_name: 'Test',
  last_name: 'User',
  created_at: '2025-01-31T00:00:00Z',
  ...overrides,
});

export const mockFinancialModelData = (overrides = {}) => ({
  id: 'model-123',
  deal_id: 'deal-123',
  name: 'Test Model',
  type: 'dcf',
  assumptions: {},
  results: {},
  created_at: '2025-01-31T00:00:00Z',
  updated_at: '2025-01-31T00:00:00Z',
  ...overrides,
});

// Test utilities
export const waitForElementToBeRemoved = (element) => {
  return new Promise((resolve) => {
    const observer = new MutationObserver(() => {
      if (!document.contains(element)) {
        observer.disconnect();
        resolve();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
};

export const mockApiResponse = (data, error = null) => {
  return Promise.resolve({ data, error });
};

export const mockApiError = (message = 'API Error') => {
  return Promise.resolve({ data: null, error: { message } });
};

// Mock file upload
export const mockFile = (name = 'test.pdf', size = 1024, type = 'application/pdf') => {
  const file = new File(['test content'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

// Mock drag and drop event
export const mockDragEvent = (files = [mockFile()]) => {
  return {
    preventDefault: jest.fn(),
    stopPropagation: jest.fn(),
    dataTransfer: {
      files,
      items: files.map(file => ({ getAsFile: () => file })),
    },
  };
};

// Performance testing utilities
export const measurePerformance = (fn) => {
  const start = performance.now();
  const result = fn();
  const end = performance.now();
  return {
    result,
    duration: end - start,
  };
};

// Accessibility testing utilities
export const checkAccessibility = async (container) => {
  // This would integrate with axe-core or similar
  // For now, return a basic check
  const buttons = container.querySelectorAll('button');
  const inputs = container.querySelectorAll('input');
  
  return {
    hasButtons: buttons.length > 0,
    hasInputs: inputs.length > 0,
    buttonCount: buttons.length,
    inputCount: inputs.length,
  };
};

// Export test constants
export const TEST_CONSTANTS = {
  TIMEOUT: 5000,
  DEBOUNCE_DELAY: 300,
  ANIMATION_DURATION: 200,
  API_TIMEOUT: 10000,
};