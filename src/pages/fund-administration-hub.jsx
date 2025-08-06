/**
 * Fund Administration Hub
 * Comprehensive fund management, LP tracking, and capital account administration
 */

import React, { useState, useEffect } from 'react';
import { 
  Building, 
  DollarSign, 
  Users, 
  TrendingUp,
  AlertTriangle,
  Calendar,
  FileText,
  PieChart,
  BarChart3,
  Calculator,
  Download,
  Upload,
  Search,
  Filter,
  Plus,
  Settings,
  Eye,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import PageScaffold from '../components/PageScaffold';
import PageToolbar from '../components/ui/PageToolbar';
import { Fund, CapitalAccount, LPReportGenerator } from '../models/FundAdministrationModels';

const FundAdministrationHub = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [funds, setFunds] = useState([]);
  const [selectedFund, setSelectedFund] = useState(null);
  const [capitalCalls, setCapitalCalls] = useState([]);
  const [distributions, setDistributions] = useState([]);
  const [lpReports, setLpReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    fund_type: '',
    vintage_year: '',
    status: ''
  });

  useEffect(() => {
    loadFundData();
  }, []);

  const loadFundData = async () => {
    try {
      setLoading(true);
      
      // Sample fund data - would be replaced with API calls
      const sampleFunds = [
        new Fund({
          id: 'fund_001',
          name: 'CPP Growth Fund III',
          fund_type: 'private_equity',
          vintage_year: 2023,
          total_commitments: 250000000,
          management_fee_rate: 0.02,
          carried_interest_rate: 0.20,
          preferred_return_rate: 0.08,
          nav: 185000000,
          irr: 0.24,
          tvpi: 1.35,
          dpi: 0.45,
          rvpi: 0.90
        }),
        new Fund({
          id: 'fund_002',
          name: 'CPP Healthcare Fund II',
          fund_type: 'private_equity',
          vintage_year: 2021,
          total_commitments: 150000000,
          management_fee_rate: 0.02,
          carried_interest_rate: 0.20,
          preferred_return_rate: 0.08,
          nav: 165000000,
          irr: 0.28,
          tvpi: 1.52,
          dpi: 0.68,
          rvpi: 0.84
        })
      ];

      // Add sample LPs to funds
      sampleFunds.forEach(fund => {
        fund.addLimitedPartner({
          investor_id: 'lp_001',
          investor_name: 'State Pension Fund',
          investor_type: 'lp',
          commitment_amount: fund.total_commitments * 0.30
        });
        fund.addLimitedPartner({
          investor_id: 'lp_002',
          investor_name: 'University Endowment',
          investor_type: 'lp',
          commitment_amount: fund.total_commitments * 0.25
        });
        fund.addLimitedPartner({
          investor_id: 'lp_003',
          investor_name: 'Insurance Company',
          investor_type: 'lp',
          commitment_amount: fund.total_commitments * 0.20
        });
      });

      setFunds(sampleFunds);
      setSelectedFund(sampleFunds[0]);
      
    } catch (error) {
      console.error('Error loading fund data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const formatMultiple = (value) => {
    return `${value.toFixed(2)}x`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading fund administration data...</p>
        </div>
      </div>
    );
  }

  return (
    <PageScaffold
      header={
        <PageToolbar
          title="Fund Administration Hub"
          subtitle="Comprehensive fund management and LP administration"
          tabs={[
            { id: 'overview', label: 'Fund Overview', icon: 'Building' },
            { id: 'capital', label: 'Capital Management', icon: 'DollarSign' },
            { id: 'investors', label: 'LP Management', icon: 'Users' },
            { id: 'reporting', label: 'LP Reporting', icon: 'FileText' },
            { id: 'compliance', label: 'Compliance', icon: 'CheckCircle' }
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          actions={[
            {
              label: 'New Capital Call',
              icon: 'Plus',
              variant: 'primary',
              onClick: () => console.log('New capital call')
            },
            {
              label: 'Process Distribution',
              icon: 'ArrowDownRight', 
              variant: 'secondary',
              onClick: () => console.log('Process distribution')
            },
            {
              label: 'Generate Report',
              icon: 'FileText',
              variant: 'outline',
              onClick: () => console.log('Generate report')
            }
          ]}
        />
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Fund Selector */}
        <div className="mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="text-sm font-medium text-muted-foreground">Selected Fund:</div>
                <select
                  value={selectedFund?.id || ''}
                  onChange={(e) => {
                    const fund = funds.find(f => f.id === e.target.value);
                    setSelectedFund(fund);
                  }}
                  className="px-3 py-2 border border-border rounded-md text-sm font-medium"
                >
                  {funds.map(fund => (
                    <option key={fund.id} value={fund.id}>
                      {fund.name} ({fund.vintage_year})
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  New Fund
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <FundOverviewView
            fund={selectedFund}
            formatCurrency={formatCurrency}
            formatPercentage={formatPercentage}
            formatMultiple={formatMultiple}
          />
        )}

        {activeTab === 'capital' && (
          <CapitalManagementView
            fund={selectedFund}
            formatCurrency={formatCurrency}
            formatPercentage={formatPercentage}
          />
        )}

        {activeTab === 'investors' && (
          <LPManagementView
            fund={selectedFund}
            formatCurrency={formatCurrency}
            formatPercentage={formatPercentage}
            formatMultiple={formatMultiple}
          />
        )}

        {activeTab === 'reporting' && (
          <LPReportingView
            fund={selectedFund}
            formatCurrency={formatCurrency}
            formatPercentage={formatPercentage}
          />
        )}

        {activeTab === 'compliance' && (
          <ComplianceView
            fund={selectedFund}
            formatCurrency={formatCurrency}
          />
        )}
      </div>
    </PageScaffold>
  );
};

// Fund Overview Component
const FundOverviewView = ({ fund, formatCurrency, formatPercentage, formatMultiple }) => {
  if (!fund) return null;

  const totalContributed = fund.getTotalContributed();
  const totalDistributed = fund.getTotalPreviousReturns();
  const unfundedCommitments = fund.total_commitments - totalContributed;

  return (
    <div className="space-y-6">
      {/* Key Fund Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Commitments</p>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(fund.total_commitments)}</p>
              </div>
              <div className="bg-primary/10 p-3 rounded-lg">
                <Building className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <Users className="h-4 w-4 text-gray-400 mr-1" />
              <span className="text-muted-foreground">{fund.capital_accounts.length} LPs</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Current NAV</p>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(fund.nav)}</p>
              </div>
              <div className="bg-success/10 p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-success">{formatPercentage(fund.irr)} IRR</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Value / Paid-In</p>
                <p className="text-2xl font-bold text-foreground">{formatMultiple(fund.tvpi)}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <Calculator className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-muted-foreground">DPI: {formatMultiple(fund.dpi)} | RVPI: {formatMultiple(fund.rvpi)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Unfunded Commitments</p>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(unfundedCommitments)}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-lg">
                <Clock className="h-6 w-6 text-warning" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-muted-foreground">{formatPercentage(unfundedCommitments / fund.total_commitments)} remaining</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fund Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="w-5 h-5" />
              <span>Fund Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fund Type:</span>
                <span className="font-medium">{fund.fund_type.replace('_', ' ').toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Vintage Year:</span>
                <span className="font-medium">{fund.vintage_year}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Management Fee:</span>
                <span className="font-medium">{formatPercentage(fund.management_fee_rate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Carried Interest:</span>
                <span className="font-medium">{formatPercentage(fund.carried_interest_rate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Preferred Return:</span>
                <span className="font-medium">{formatPercentage(fund.preferred_return_rate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fund Life:</span>
                <span className="font-medium">{fund.fund_life} years</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Capital Summary</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-muted-foreground">Contributed Capital</span>
                  <span className="font-medium">{formatCurrency(totalContributed)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${(totalContributed / fund.total_commitments) * 100}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-muted-foreground">Distributed Capital</span>
                  <span className="font-medium">{formatCurrency(totalDistributed)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{ width: `${(totalDistributed / totalContributed) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <div className="flex justify-between">
                  <span className="text-foreground font-medium">Net Cash Flow:</span>
                  <span className={`font-bold ${totalDistributed - totalContributed >= 0 ? 'text-success' : 'text-destructive'}`}>
                    {formatCurrency(totalDistributed - totalContributed)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Recent Fund Activity</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Sample recent activities */}
            <div className="flex items-center space-x-4 p-3 bg-muted/50 rounded-lg">
              <div className="bg-blue-600 p-2 rounded-full">
                <ArrowUpRight className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">Capital Call #12 Issued</p>
                <p className="text-sm text-muted-foreground">{formatCurrency(15000000)} called for TechCorp acquisition</p>
              </div>
              <div className="text-sm text-muted-foreground">2 days ago</div>
            </div>
            
            <div className="flex items-center space-x-4 p-3 bg-muted/50 rounded-lg">
              <div className="bg-green-600 p-2 rounded-full">
                <ArrowDownRight className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">Distribution Processed</p>
                <p className="text-sm text-muted-foreground">{formatCurrency(8500000)} distributed from RetailCorp exit</p>
              </div>
              <div className="text-sm text-muted-foreground">1 week ago</div>
            </div>
            
            <div className="flex items-center space-x-4 p-3 bg-muted/50 rounded-lg">
              <div className="bg-purple-600 p-2 rounded-full">
                <FileText className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">Q4 LP Reports Generated</p>
                <p className="text-sm text-muted-foreground">Quarterly reports sent to all Limited Partners</p>
              </div>
              <div className="text-sm text-muted-foreground">2 weeks ago</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Capital Management Component
const CapitalManagementView = ({ fund, formatCurrency, formatPercentage }) => {
  if (!fund) return null;

  return (
    <div className="space-y-6">
      {/* Capital Call Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ArrowUpRight className="w-5 h-5" />
              <span>Capital Calls</span>
            </div>
            <Button size="sm" variant="primary">
              <Plus className="w-4 h-4 mr-1" />
              New Capital Call
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Call #</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Amount</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Purpose</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* Sample capital calls */}
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4">12</td>
                  <td className="py-3 px-4">Jan 15, 2025</td>
                  <td className="py-3 px-4 font-medium">{formatCurrency(15000000)}</td>
                  <td className="py-3 px-4">TechCorp Acquisition</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning/10 text-yellow-800">
                      Pending
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button size="sm" variant="ghost">View</Button>
                  </td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4">11</td>
                  <td className="py-3 px-4">Dec 1, 2024</td>
                  <td className="py-3 px-4 font-medium">{formatCurrency(12000000)}</td>
                  <td className="py-3 px-4">Management Fees Q4</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success/10 text-green-800">
                      Completed
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button size="sm" variant="ghost">View</Button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Distribution Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ArrowDownRight className="w-5 h-5" />
              <span>Distributions</span>
            </div>
            <Button size="sm" variant="primary">
              <Plus className="w-4 h-4 mr-1" />
              Process Distribution
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Amount</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Source</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* Sample distributions */}
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4">Jan 8, 2025</td>
                  <td className="py-3 px-4 font-medium">{formatCurrency(8500000)}</td>
                  <td className="py-3 px-4">RetailCorp Exit</td>
                  <td className="py-3 px-4">Capital Gain</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success/10 text-green-800">
                      Completed
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button size="sm" variant="ghost">View</Button>
                  </td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4">Dec 15, 2024</td>
                  <td className="py-3 px-4 font-medium">{formatCurrency(3200000)}</td>
                  <td className="py-3 px-4">HealthTech Dividend</td>
                  <td className="py-3 px-4">Income</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success/10 text-green-800">
                      Completed
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button size="sm" variant="ghost">View</Button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Waterfall Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calculator className="w-5 h-5" />
            <span>Waterfall Analysis</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-foreground mb-4">Current Waterfall Position</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Return of Capital:</span>
                  <span className="font-medium">{formatCurrency(45000000)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Preferred Return (8%):</span>
                  <span className="font-medium">{formatCurrency(12000000)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">GP Catch-up (20%):</span>
                  <span className="font-medium">{formatCurrency(3000000)}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-3">
                  <span className="text-foreground font-medium">Remaining 80/20 Split:</span>
                  <span className="font-medium">{formatCurrency(125000000)}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-foreground mb-4">Next Distribution Scenario</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Available for Distribution:</span>
                  <span className="font-medium">{formatCurrency(20000000)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">To LPs (80%):</span>
                  <span className="font-medium">{formatCurrency(16000000)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">To GP (20%):</span>
                  <span className="font-medium">{formatCurrency(4000000)}</span>
                </div>
                <div className="pt-3">
                  <Button size="sm" variant="outline" className="w-full">
                    Run Distribution Scenario
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// LP Management Component  
const LPManagementView = ({ fund, formatCurrency, formatPercentage, formatMultiple }) => {
  if (!fund) return null;

  return (
    <div className="space-y-6">
      {/* LP Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total LPs</p>
                <p className="text-2xl font-bold text-foreground">{fund.capital_accounts.length}</p>
              </div>
              <div className="bg-primary/10 p-3 rounded-lg">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Average Commitment</p>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(fund.total_commitments / fund.capital_accounts.length)}
                </p>
              </div>
              <div className="bg-success/10 p-3 rounded-lg">
                <Calculator className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Largest LP Share</p>
                <p className="text-2xl font-bold text-foreground">30%</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <PieChart className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* LP Directory */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Limited Partner Directory</span>
            </div>
            <Button size="sm" variant="primary">
              <Plus className="w-4 h-4 mr-1" />
              Add LP
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Investor</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Commitment</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Contributed</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Distributed</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">NAV</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">TVPI</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {fund.capital_accounts.map(account => (
                  <tr key={account.id} className="border-b border-gray-100">
                    <td className="py-3 px-4">
                      <div>
                        <div className="font-medium text-foreground">{account.investor_name}</div>
                        <div className="text-sm text-muted-foreground">{account.investor_id}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-blue-800">
                        {account.investor_type.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium">{formatCurrency(account.commitment_amount)}</td>
                    <td className="py-3 px-4">{formatCurrency(account.getTotalContributions())}</td>
                    <td className="py-3 px-4">{formatCurrency(account.getTotalDistributions())}</td>
                    <td className="py-3 px-4">{formatCurrency(account.getCurrentNAV())}</td>
                    <td className="py-3 px-4 font-medium">{formatMultiple(account.calculateTVPI())}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center space-x-2 justify-end">
                        <Button size="sm" variant="ghost">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <FileText className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// LP Reporting Component
const LPReportingView = ({ fund, formatCurrency, formatPercentage }) => {
  if (!fund) return null;

  return (
    <div className="space-y-6">
      {/* Report Generation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="w-5 h-5" />
              <span>Quarterly Reports</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Reporting Period
                </label>
                <select className="w-full px-3 py-2 border border-border rounded-md">
                  <option>Q4 2024</option>
                  <option>Q3 2024</option>
                  <option>Q2 2024</option>
                  <option>Q1 2024</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Report Template
                </label>
                <select className="w-full px-3 py-2 border border-border rounded-md">
                  <option>Standard LP Report</option>
                  <option>ILPA Template</option>
                  <option>Custom Format</option>
                </select>
              </div>

              <div className="pt-4 space-y-2">
                <Button variant="primary" className="w-full">
                  <FileText className="w-4 h-4 mr-2" />
                  Generate All LP Reports
                </Button>
                <Button variant="outline" className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Download Previous Reports
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>Reporting Calendar</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-primary/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-blue-900">Q1 2025 Reports Due</p>
                    <p className="text-sm text-primary">April 15, 2025</p>
                  </div>
                  <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded">
                    45 days
                  </span>
                </div>
              </div>
              
              <div className="p-3 bg-success/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-green-900">Q4 2024 Reports</p>
                    <p className="text-sm text-success">Completed January 15, 2025</p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-success" />
                </div>
              </div>

              <div className="p-3 bg-warning/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-yellow-900">Annual K-1s</p>
                    <p className="text-sm text-warning">Due March 15, 2025</p>
                  </div>
                  <span className="text-xs font-medium text-warning bg-warning/10 px-2 py-1 rounded">
                    15 days
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Reports */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Recent Reports</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Period</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Generated</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Recipients</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4 font-medium">Q4 2024</td>
                  <td className="py-3 px-4">Jan 15, 2025</td>
                  <td className="py-3 px-4">{fund.capital_accounts.length} LPs</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success/10 text-green-800">
                      Distributed
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button size="sm" variant="ghost">
                      <Download className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4 font-medium">Q3 2024</td>
                  <td className="py-3 px-4">Oct 15, 2024</td>
                  <td className="py-3 px-4">{fund.capital_accounts.length} LPs</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success/10 text-green-800">
                      Distributed
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button size="sm" variant="ghost">
                      <Download className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Compliance Component
const ComplianceView = ({ fund, formatCurrency }) => {
  if (!fund) return null;

  return (
    <div className="space-y-6">
      {/* Compliance Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Regulatory Status</p>
                <p className="text-lg font-bold text-success">Compliant</p>
              </div>
              <div className="bg-success/10 p-3 rounded-lg">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Open Issues</p>
                <p className="text-2xl font-bold text-warning">2</p>
              </div>
              <div className="bg-warning/10 p-3 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Next Audit</p>
                <p className="text-lg font-bold text-primary">Q2 2025</p>
              </div>
              <div className="bg-primary/10 p-3 rounded-lg">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Reporting Rate</p>
                <p className="text-2xl font-bold text-success">100%</p>
              </div>
              <div className="bg-success/10 p-3 rounded-lg">
                <FileText className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Compliance Checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5" />
            <span>Compliance Checklist</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-success/5 rounded-lg">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-success" />
                <div>
                  <p className="font-medium text-green-900">SEC Filings Current</p>
                  <p className="text-sm text-success">All required filings submitted on time</p>
                </div>
              </div>
              <span className="text-sm text-success">✓ Complete</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-success/5 rounded-lg">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-success" />
                <div>
                  <p className="font-medium text-green-900">ILPA Reporting</p>
                  <p className="text-sm text-success">Following ILPA best practices</p>
                </div>
              </div>
              <span className="text-sm text-success">✓ Complete</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-warning/5 rounded-lg">
              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-warning" />
                <div>
                  <p className="font-medium text-yellow-900">Annual Audit</p>
                  <p className="text-sm text-warning">Due Q2 2025 - preparation in progress</p>
                </div>
              </div>
              <span className="text-sm text-warning">In Progress</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-destructive/5 rounded-lg">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                <div>
                  <p className="font-medium text-red-900">Side Letter Review</p>
                  <p className="text-sm text-destructive">2 side letters require annual review</p>
                </div>
              </div>
              <span className="text-sm text-destructive">Action Required</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Regulatory Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Regulatory Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fund Structure:</span>
                <span className="font-medium">{fund.fund_structure.replace('_', ' ').toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Regulatory Status:</span>
                <span className="font-medium text-success">{fund.regulatory_status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Auditor:</span>
                <span className="font-medium">{fund.audit_firm || 'TBD'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Administrator:</span>
                <span className="font-medium">{fund.administrator || 'TBD'}</span>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Valuation:</span>
                <span className="font-medium">{fund.last_valuation_date ? new Date(fund.last_valuation_date).toLocaleDateString() : 'TBD'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Next Valuation:</span>
                <span className="font-medium">Mar 31, 2025</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Compliance Flags:</span>
                <span className="font-medium text-success">{fund.compliance_flags.length || 'None'}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FundAdministrationHub;
