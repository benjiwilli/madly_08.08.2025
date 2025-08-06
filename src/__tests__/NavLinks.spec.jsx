import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import { jest } from '@jest/globals';
import { Sidebar } from '../components/ui/Sidebar';

// Mock dependencies
jest.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'test-user', name: 'Test User' },
    loading: false
  })
}));

jest.mock('../contexts/UserPrefsContext', () => ({
  useUserPrefs: () => ({
    sidebarCollapsed: false,
    setSidebarCollapsed: jest.fn()
  })
}));

const renderWithRouter = (component, { route = '/' } = {}) => {
  return render(
    <MemoryRouter initialEntries={[route]}>
      {component}
    </MemoryRouter>
  );
};

describe('Navigation Links', () => {
  test('Deal Intake link uses client-side navigation', () => {
    const { container } = renderWithRouter(<Sidebar />);
    
    // Find the Deal Intake link
    const dealIntakeLink = screen.getByText('Deal Intake');
    expect(dealIntakeLink).toBeInTheDocument();
    
    // Check that it's a Link component (not an anchor tag)
    const linkElement = dealIntakeLink.closest('a');
    expect(linkElement).toHaveAttribute('href', '/deal-intake-wizard');
    
    // Verify it's not an absolute URL
    expect(linkElement.href).not.toContain('http');
    expect(linkElement.href).not.toContain('https');
    expect(linkElement.href).not.toContain('netlify.app');
  });

  test('All navigation links use relative paths', () => {
    const { container } = renderWithRouter(<Sidebar />);
    
    // Get all navigation links
    const links = container.querySelectorAll('a[href]');
    
    links.forEach(link => {
      const href = link.getAttribute('href');
      // Skip external links or special cases
      if (href && !href.startsWith('http') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
        // Check that internal links start with /
        expect(href).toMatch(/^\/[^\/]*/);
        // Check that they don't contain absolute URLs
        expect(href).not.toContain('http://');
        expect(href).not.toContain('https://');
        expect(href).not.toContain('netlify.app');
      }
    });
  });

  test('Deal Intake link navigates correctly', () => {
    const { container } = renderWithRouter(<Sidebar />);
    
    const dealIntakeLink = screen.getByText('Deal Intake');
    expect(dealIntakeLink).toBeInTheDocument();
    
    // Click the link
    fireEvent.click(dealIntakeLink);
    
    // The link should have the correct href
    const linkElement = dealIntakeLink.closest('a');
    expect(linkElement).toHaveAttribute('href', '/deal-intake-wizard');
  });

  test('Dashboard link uses client-side navigation', () => {
    const { container } = renderWithRouter(<Sidebar />);
    
    const dashboardLink = screen.getByText('Dashboard');
    expect(dashboardLink).toBeInTheDocument();
    
    const linkElement = dashboardLink.closest('a');
    expect(linkElement).toHaveAttribute('href', '/dashboard');
    expect(linkElement.href).not.toContain('http');
  });

  test('Valuation Workbench link uses client-side navigation', () => {
    const { container } = renderWithRouter(<Sidebar />);
    
    const valuationLink = screen.getByText('Valuation Workbench');
    expect(valuationLink).toBeInTheDocument();
    
    const linkElement = valuationLink.closest('a');
    expect(linkElement).toHaveAttribute('href', '/deal-valuation-workbench');
    expect(linkElement.href).not.toContain('http');
  });
});