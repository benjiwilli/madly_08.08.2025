import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { UserPrefsProvider } from '../../contexts/UserPrefsContext';
import { ToastProvider } from '../../components/ui/Toast';
import Dashboard from './index';

// Mock dependencies
jest.mock('../../contexts/UserPrefsContext', () => ({
  UserPrefsProvider: ({ children }) => <>{children}</>,
  useUserPrefs: () => ({
    state: { layout: [] },
    trackEvent: jest.fn(),
    saveLayout: jest.fn(),
  }),
}));

jest.mock('../../components/ui/Toast', () => ({
  ...jest.requireActual('../../components/ui/Toast'),
  useToast: () => ({
    success: jest.fn(),
    error: jest.fn(),
  }),
}));

// Mock child components that might have complex dependencies
jest.mock('./components/AdaptiveDashboardOrchestrator', () => ({ children }) => (
  <div data-testid="adaptive-dashboard-orchestrator">
    {children({
      busy: false,
      orderedWidgets: ['kpi-overview', 'recent-deals'],
      recommendations: [],
      quickActions: [],
      onRearrange: jest.fn(),
      toggleAutoArrange: jest.fn(),
      flags: { enableAutoArrange: false },
      explain: jest.fn(() => ({ reasons: [] })),
      track: jest.fn(),
      recommendationsAI: {},
    })}
  </div>
));
jest.mock('./components/RealWidgets', () => ({
    createRealWidget: (id) => <div>Mocked Widget: {id}</div>
}));

jest.mock('../../utils/quickActionsService', () => ({
  quickActionsHandler: {
    handleFileImport: jest.fn().mockResolvedValue({ success: true }),
    handleReportExport: jest.fn().mockResolvedValue({ success: true }),
  },
}));


const renderDashboard = () => {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <UserPrefsProvider>
          <Dashboard />
        </UserPrefsProvider>
      </ToastProvider>
    </MemoryRouter>
  );
};

describe('Dashboard', () => {
  it('renders the main heading', () => {
    renderDashboard();
    expect(screen.getByText('Executive Command Center')).toBeInTheDocument();
  });

  it('renders the key KPI cards', () => {
    renderDashboard();

    const aumCard = screen.getByTestId('kpi-card-aum');
    expect(within(aumCard).getByText('Assets Under Management')).toBeInTheDocument();

    const returnsCard = screen.getByTestId('kpi-card-returns');
    expect(within(returnsCard).getByText('Net IRR')).toBeInTheDocument();

    const pipelineCard = screen.getByTestId('kpi-card-pipeline');
    expect(within(pipelineCard).getByText('Active Pipeline')).toBeInTheDocument();

    const performanceCard = screen.getByTestId('kpi-card-performance');
    expect(within(performanceCard).getByText('Win Rate')).toBeInTheDocument();
  });

  it('renders the institutional workflows quick actions panel', () => {
    renderDashboard();
    expect(screen.getByText('Institutional Workflows')).toBeInTheDocument();
  });

  it('renders the analytics and intelligence center', () => {
    renderDashboard();
    expect(screen.getByText('Analytics & Intelligence Center')).toBeInTheDocument();
  });

  it('renders the main widgets', () => {
    renderDashboard();
    expect(screen.getByText('Mocked Widget: kpi-overview')).toBeInTheDocument();
    expect(screen.getByText('Mocked Widget: recent-deals')).toBeInTheDocument();
  });
});
