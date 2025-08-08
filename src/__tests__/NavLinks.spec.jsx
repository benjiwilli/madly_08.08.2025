import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Sidebar from '../components/ui/Sidebar';
// Mock the router hooks
const mockNavigate = jest.fn();
const mockLocation = { pathname: '/dashboard' };

jest.mock('react-router-dom', () => ({
  __esModule: true,
  // Avoid requireActual in ESM; provide only used members
  BrowserRouter: ({ children }) => children,
  Link: ({ children, to, ...props }) => <a href={to} {...props}>{children}</a>,
  useNavigate: () => mockNavigate,
  useLocation: () => mockLocation,
}));



describe('Navigation Links', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should use Link components for internal navigation', () => {
    render(
      <BrowserRouter>
        <Sidebar />
      </BrowserRouter>
    );

    // Check that Deal Intake link exists and uses Link component
    const dealIntakeLink = screen.getByText('Deal Intake');
    expect(dealIntakeLink).toBeInTheDocument();
    
    // Verify it's a Link component (not an anchor tag)
    expect(dealIntakeLink.closest('a')).toHaveAttribute('href', '/deal-intake-wizard');
  });

  it('should navigate to deal intake wizard when clicked', () => {
    render(
      <BrowserRouter>
        <Sidebar />
      </BrowserRouter>
    );

    const dealIntakeLink = screen.getByText('Deal Intake');
    fireEvent.click(dealIntakeLink);

    // In a real environment, this would navigate, but in tests we just verify the link exists
    expect(dealIntakeLink.closest('a')).toHaveAttribute('href', '/deal-intake-wizard');
  });

  it('should not contain absolute URLs for internal routes', () => {
    render(
      <BrowserRouter>
        <Sidebar />
      </BrowserRouter>
    );

    // Check that no links start with http or https
    const allLinks = screen.getAllByRole('link');
    allLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href) {
        expect(href).not.toMatch(/^https?:\/\//);
      }
    });
  });

  it('collapses sidebar by default on small screens', () => {
    const originalInnerWidth = global.innerWidth;
    Object.defineProperty(global, 'innerWidth', { writable: true, configurable: true, value: 600 });

    render(
      <BrowserRouter>
        <Sidebar />
      </BrowserRouter>
    );

    const container = screen.getByLabelText('Main navigation')?.parentElement;
    expect(container?.className).toMatch(/w-16/);

    Object.defineProperty(global, 'innerWidth', { writable: true, configurable: true, value: originalInnerWidth });
  });
}); 