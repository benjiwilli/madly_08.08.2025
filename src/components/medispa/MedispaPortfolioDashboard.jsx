import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Building2, 
  Users, 
  Target, 
  AlertTriangle, 
  CheckCircle2, 
  Clock,
  BarChart3,
  PieChart,
  Activity,
  Download,
  Filter,
  RefreshCw,
  Eye,
  Edit3,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  MapPin,
  Star
} from 'lucide-react';
import { MedispaPortfolioManagementService } from '../../services/medispa/portfolioManagement';

const MedispaPortfolioDashboard = () => {
  const [portfolioData, setPortfolioData] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [performanceMetrics, setPerformanceMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('overview');
  const [showFilters, setShowFilters] = useState(false);

  const portfolioService = new MedispaPortfolioManagementService();

  useEffect(() => {
    loadPortfolioData();
  }, []);

  const loadPortfolioData = async () => {
    setLoading(true);
    try {
      const [overview, portfolioCompanies, performance] = await Promise.all([
        portfolioService.getPortfolioOverview(),
        portfolioService.getPortfolioCompanies(),
        portfolioService.getPerformanceMetrics()
      ]);
      
      setPortfolioData(overview);
      setCompanies(portfolioCompanies);
      setPerformanceMetrics(performance);
    } catch (error) {
      console.error('Error loading portfolio data:', error);
    }
    setLoading(false);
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
    return `${value?.toFixed(1)}%`;
  };

  const getStatusColor = (status) => {
    const colors = {
      'Completed': 'bg-green-100 text-green-800',
      'In Progress': 'bg-blue-100 text-blue-800',
      'Planned': 'bg-yellow-100 text-yellow-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getRiskColor = (severity) => {
    const colors = {
      'High': 'text-destructive',
      'Medium': 'text-yellow-600',
      'Low': 'text-success'
    };
    return colors[severity] || 'text-gray-600';
  };

  const calculatePortfolioGrowth = () => {
    if (!companies.length) return 0;
    const totalCurrentRevenue = companies.reduce((sum, c) => sum + c.currentRevenue, 0);
    const totalEntryRevenue = companies.reduce((sum, c) => sum + c.revenueAtEntry, 0);
    return ((totalCurrentRevenue - totalEntryRevenue) / totalEntryRevenue) * 100;
  };

  if (loading || !portfolioData) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="text-gray-600">Loading portfolio data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Medispa Portfolio Management</h1>
              <p className="text-gray-600">Monitor and optimize your medispa investments</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </button>
              <button
                onClick={loadPortfolioData}
                className="flex items-center px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </button>
              <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </button>
            </div>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total AUM</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(portfolioData.totalAUM)}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              <ArrowUpRight className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-sm text-success">{formatPercentage(portfolioData.performanceMetrics.irrCumulative)}</span>
              <span className="text-sm text-gray-500 ml-1">IRR</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Portfolio Companies</p>
                <p className="text-2xl font-bold text-gray-900">{portfolioData.totalInvestments}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <Building2 className="w-6 h-6 text-success" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              <span className="text-sm text-gray-600">Avg. Multiple:</span>
              <span className="text-sm font-medium text-gray-900 ml-1">{portfolioData.averageMultiple}x</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total EBITDA</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(portfolioData.totalEBITDA)}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              <ArrowUpRight className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-sm text-success">{formatPercentage(calculatePortfolioGrowth())}</span>
              <span className="text-sm text-gray-500 ml-1">Growth</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Unrealized Gains</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(portfolioData.performanceMetrics.unrealizedGains)}
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <Activity className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              <span className="text-sm text-gray-600">MOIM:</span>
              <span className="text-sm font-medium text-gray-900 ml-1">{portfolioData.performanceMetrics.moimCumulative}x</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm border mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {[
                { id: 'overview', name: 'Portfolio Overview', icon: BarChart3 },
                { id: 'companies', name: 'Portfolio Companies', icon: Building2 },
                { id: 'performance', name: 'Performance', icon: TrendingUp },
                { id: 'initiatives', name: 'Value Creation', icon: Target }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveView(tab.id)}
                    className={`${
                      activeView === tab.id
                        ? 'border-blue-500 text-primary'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {tab.name}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {activeView === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Geographic Distribution</h3>
                    <div className="space-y-3">
                      {Object.entries(portfolioData.geographicDistribution).map(([region, count]) => (
                        <div key={region} className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">{region}</span>
                          <div className="flex items-center">
                            <div className="w-24 bg-gray-200 rounded-full h-2 mr-3">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${(count / portfolioData.totalInvestments) * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium text-gray-900">{count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance vs. Benchmarks</h3>
                    {performanceMetrics && (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">IRR</span>
                          <div className="flex items-center">
                            <span className="text-sm font-medium text-gray-900 mr-2">{formatPercentage(portfolioData.performanceMetrics.irrCumulative)}</span>
                            <span className="text-xs text-gray-500">vs {formatPercentage(performanceMetrics.benchmarkComparison.industryIRR)}</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">MOIM</span>
                          <div className="flex items-center">
                            <span className="text-sm font-medium text-gray-900 mr-2">{portfolioData.performanceMetrics.moimCumulative}x</span>
                            <span className="text-xs text-gray-500">vs {performanceMetrics.benchmarkComparison.industryMOIM}x</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Avg. Multiple</span>
                          <div className="flex items-center">
                            <span className="text-sm font-medium text-gray-900 mr-2">{portfolioData.averageMultiple}x</span>
                            <span className="text-xs text-gray-500">vs {performanceMetrics.benchmarkComparison.industryMultiple}x</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeView === 'companies' && (
              <div className="space-y-4">
                {companies.map((company) => (
                  <div key={company.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">{company.companyName}</h3>
                        <div className="flex items-center text-sm text-gray-600 mb-2">
                          <MapPin className="w-4 h-4 mr-1" />
                          {company.locations} locations
                          <span className="mx-2">•</span>
                          <Calendar className="w-4 h-4 mr-1" />
                          Acquired {new Date(company.acquisitionDate).getFullYear()}
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedCompany(selectedCompany === company.id ? null : company.id)}
                        className="flex items-center px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        {selectedCompany === company.id ? 'Hide' : 'View'} Details
                      </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-lg font-semibold text-gray-900">{formatCurrency(company.currentRevenue)}</div>
                        <div className="text-xs text-gray-600">Current Revenue</div>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-lg font-semibold text-gray-900">{formatCurrency(company.currentEbitda)}</div>
                        <div className="text-xs text-gray-600">Current EBITDA</div>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-lg font-semibold text-gray-900">{formatCurrency(company.currentValuation)}</div>
                        <div className="text-xs text-gray-600">Current Valuation</div>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-lg font-semibold text-success">+{formatCurrency(company.unrealizedGain)}</div>
                        <div className="text-xs text-gray-600">Unrealized Gain</div>
                      </div>
                    </div>

                    {selectedCompany === company.id && (
                      <div className="mt-6 pt-6 border-t border-gray-200 space-y-6">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-3">Key Metrics</h4>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <div className="text-center p-2 bg-blue-50 rounded">
                              <div className="text-sm font-medium">{formatPercentage(company.keyMetrics.sameStoreGrowth)}</div>
                              <div className="text-xs text-gray-600">Same Store Growth</div>
                            </div>
                            <div className="text-center p-2 bg-green-50 rounded">
                              <div className="text-sm font-medium">{formatPercentage(company.keyMetrics.customerRetention)}</div>
                              <div className="text-xs text-gray-600">Customer Retention</div>
                            </div>
                            <div className="text-center p-2 bg-purple-50 rounded">
                              <div className="text-sm font-medium">{formatCurrency(company.keyMetrics.averageTicket)}</div>
                              <div className="text-xs text-gray-600">Avg. Ticket</div>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-3">Value Creation Initiatives</h4>
                          <div className="space-y-2">
                            {company.valueCreationInitiatives.map((initiative, index) => (
                              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{initiative.initiative}</div>
                                  <div className="text-xs text-gray-600">{initiative.description}</div>
                                </div>
                                <div className="flex items-center space-x-3">
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(initiative.status)}`}>
                                    {initiative.status}
                                  </span>
                                  <span className="text-sm font-medium text-gray-900">{formatCurrency(initiative.impact)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-3">Risk Factors</h4>
                          <div className="space-y-2">
                            {company.riskFactors.map((risk, index) => (
                              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{risk.risk}</div>
                                  <div className="text-xs text-gray-600">{risk.mitigation}</div>
                                </div>
                                <span className={`text-sm font-medium ${getRiskColor(risk.severity)}`}>
                                  {risk.severity}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-lg">
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Exit Strategy</h4>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-600">Target Exit:</span>
                              <span className="ml-2 font-medium">{company.exitStrategy.targetExitDate}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Expected Value:</span>
                              <span className="ml-2 font-medium">{formatCurrency(company.exitStrategy.exitValue)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeView === 'performance' && performanceMetrics && (
              <div className="space-y-6">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Quarterly Performance Trends</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {performanceMetrics.quarterlyMetrics.map((quarter, index) => (
                      <div key={index} className="text-center p-4 bg-white rounded-lg">
                        <div className="text-sm font-medium text-gray-600 mb-2">{quarter.quarter}</div>
                        <div className="text-lg font-bold text-gray-900 mb-1">{formatCurrency(quarter.revenue)}</div>
                        <div className="text-sm text-gray-600 mb-2">Revenue</div>
                        <div className="text-sm font-medium text-primary">{formatPercentage(quarter.irr)} IRR</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeView === 'initiatives' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Value Creation Initiatives</h3>
                  <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Initiative
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-green-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-success">
                      {companies.reduce((sum, c) => sum + c.valueCreationInitiatives.filter(i => i.status === 'Completed').length, 0)}
                    </div>
                    <div className="text-sm text-gray-600">Completed</div>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-primary">
                      {companies.reduce((sum, c) => sum + c.valueCreationInitiatives.filter(i => i.status === 'In Progress').length, 0)}
                    </div>
                    <div className="text-sm text-gray-600">In Progress</div>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-yellow-600">
                      {companies.reduce((sum, c) => sum + c.valueCreationInitiatives.filter(i => i.status === 'Planned').length, 0)}
                    </div>
                    <div className="text-sm text-gray-600">Planned</div>
                  </div>
                </div>

                <div className="space-y-4">
                  {companies.map((company) => (
                    <div key={company.id} className="border border-gray-200 rounded-lg p-6">
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">{company.companyName}</h4>
                      <div className="space-y-3">
                        {company.valueCreationInitiatives.map((initiative, index) => (
                          <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <h5 className="text-sm font-medium text-gray-900">{initiative.initiative}</h5>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(initiative.status)}`}>
                                  {initiative.status}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{initiative.description}</p>
                              <div className="flex items-center text-sm">
                                <span className="text-gray-600">Expected Impact:</span>
                                <span className="ml-2 font-medium text-success">{formatCurrency(initiative.impact)}</span>
                              </div>
                            </div>
                            <button className="ml-4 p-2 text-gray-400 hover:text-gray-600">
                              <Edit3 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedispaPortfolioDashboard;