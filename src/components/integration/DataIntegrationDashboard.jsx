/**
 * Data Integration Dashboard
 * Comprehensive interface for managing CRM, market data, and external API integrations
 */

import React, { useState, useEffect } from 'react';
import {
  Database,
  Zap,
  Settings,
  CheckCircle,
  AlertCircle,
  Clock,
  TrendingUp,
  RefreshCw,
  Plus,
  Edit,
  Trash2,
  Eye,
  Download,
  Upload,
  Activity,
  BarChart3,
  DollarSign,
  Users,
  Building,
  Globe,
  Shield,
  Key,
  Webhook,
  Wifi,
  WifiOff,
  Server,
  CloudDownload,
  Filter,
  Search
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import dataIntegrationService from '../../services/dataIntegrationService';

const DataIntegrationDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [integrations, setIntegrations] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [syncHistory, setSyncHistory] = useState([]);
  const [realTimeStatus, setRealTimeStatus] = useState({});
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadIntegrations();
    loadSyncHistory();
    checkRealTimeStatus();
  }, []);

  const loadIntegrations = async () => {
    try {
      const integrationsData = await dataIntegrationService.getAllIntegrations();
      setIntegrations(integrationsData);
    } catch (error) {
      console.error('Failed to load integrations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSyncHistory = async () => {
    // Mock sync history data
    const history = [
      {
        id: 1,
        integration: 'Salesforce',
        type: 'accounts',
        status: 'success',
        recordCount: 1247,
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        duration: 2340
      },
      {
        id: 2,
        integration: 'HubSpot',
        type: 'companies',
        status: 'success',
        recordCount: 856,
        timestamp: new Date(Date.now() - 60 * 60 * 1000),
        duration: 1890
      },
      {
        id: 3,
        integration: 'Bloomberg',
        type: 'securities',
        status: 'warning',
        recordCount: 445,
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        duration: 4520,
        warning: 'Rate limit approached'
      },
      {
        id: 4,
        integration: 'Alpha Vantage',
        type: 'company_profile',
        status: 'error',
        recordCount: 0,
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
        duration: 5000,
        error: 'API quota exceeded'
      }
    ];
    setSyncHistory(history);
  };

  const checkRealTimeStatus = () => {
    // Mock real-time status
    setRealTimeStatus({
      salesforce: { connected: true, lastHeartbeat: new Date() },
      hubspot: { connected: true, lastHeartbeat: new Date() },
      bloomberg: { connected: false, lastHeartbeat: new Date(Date.now() - 10 * 60 * 1000) },
      refinitiv: { connected: true, lastHeartbeat: new Date() }
    });
  };

  const getIntegrationIcon = (type) => {
    const icons = {
      crm: <Users className="w-5 h-5" />,
      market_data: <TrendingUp className="w-5 h-5" />,
      financial_data: <DollarSign className="w-5 h-5" />,
      regulatory: <Shield className="w-5 h-5" />
    };
    return icons[type] || <Database className="w-5 h-5" />;
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
      error: 'bg-red-100 text-red-800',
      warning: 'bg-orange-100 text-orange-800',
      not_configured: 'bg-gray-100 text-gray-600'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getSyncStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-orange-600" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const handleSync = async (systemId, dataType) => {
    try {
      setIsLoading(true);
      await dataIntegrationService.syncData(systemId, dataType);
      await loadSyncHistory();
      console.log(`Sync completed for ${systemId}:${dataType}`);
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDuration = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    }
    return `${seconds}s`;
  };

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const filteredHistory = syncHistory.filter(item =>
    item.integration.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sample supported integrations for setup
  const supportedIntegrations = [
    { id: 'salesforce', name: 'Salesforce', type: 'crm', description: 'Sync accounts, contacts, and opportunities' },
    { id: 'hubspot', name: 'HubSpot', type: 'crm', description: 'Import companies, deals, and contacts' },
    { id: 'pipedrive', name: 'Pipedrive', type: 'crm', description: 'Connect deals and organizations' },
    { id: 'bloomberg', name: 'Bloomberg Terminal', type: 'market_data', description: 'Real-time market data and analytics' },
    { id: 'refinitiv', name: 'Refinitiv Eikon', type: 'market_data', description: 'Financial data and news feeds' },
    { id: 'factset', name: 'FactSet', type: 'market_data', description: 'Institutional research and analytics' },
    { id: 'alpha_vantage', name: 'Alpha Vantage', type: 'financial_data', description: 'Stock prices and fundamentals' },
    { id: 'financial_modeling_prep', name: 'Financial Modeling Prep', type: 'financial_data', description: 'Company profiles and financial statements' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Data Integration Hub</h1>
          <p className="text-gray-600">Manage CRM, market data, and external API connections</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => loadIntegrations()}>
            <RefreshCw className="w-4 h-4 mr-1" />
            Refresh
          </Button>
          <Button variant="primary" onClick={() => setShowSetupModal(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Add Integration
          </Button>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Integrations</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Object.values(integrations).filter(i => i.status === 'active').length}
                </p>
              </div>
              <Database className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <CheckCircle className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-green-600">All systems operational</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Real-time Connections</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Object.values(realTimeStatus).filter(s => s.connected).length}
                </p>
              </div>
              <Zap className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <Wifi className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-green-600">Live data streaming</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Today's Syncs</p>
                <p className="text-2xl font-bold text-gray-900">
                  {syncHistory.filter(s => s.timestamp > new Date(Date.now() - 24*60*60*1000)).length}
                </p>
              </div>
              <RefreshCw className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-blue-600 mr-1" />
              <span className="text-blue-600">
                {formatNumber(syncHistory.reduce((sum, s) => sum + s.recordCount, 0))} records
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Data Quality Score</p>
                <p className="text-2xl font-bold text-gray-900">94%</p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <CheckCircle className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-green-600">Excellent quality</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex space-x-1">
              {[
                { id: 'overview', label: 'Overview', icon: Eye },
                { id: 'integrations', label: 'Integrations', icon: Database },
                { id: 'sync-history', label: 'Sync History', icon: Clock },
                { id: 'real-time', label: 'Real-time', icon: Zap }
              ].map(tab => (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setActiveTab(tab.id)}
                >
                  <tab.icon className="w-4 h-4 mr-1" />
                  {tab.label}
                </Button>
              ))}
            </div>
            {activeTab === 'sync-history' && (
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search syncs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-3 py-1 border border-gray-300 rounded-md text-sm"
                  />
                </div>
                <Button variant="outline" size="sm">
                  <Filter className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Integration Status */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Integration Status</h3>
                  <div className="space-y-3">
                    {Object.entries(integrations).map(([id, integration]) => (
                      <div key={id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-3">
                          {getIntegrationIcon(integration.type)}
                          <div>
                            <div className="font-medium">{integration.name}</div>
                            <div className="text-sm text-gray-600 capitalize">{integration.type?.replace('_', ' ')}</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(integration.status)}>
                            {integration.status}
                          </Badge>
                          {integration.realTimeEnabled && <Wifi className="w-4 h-4 text-green-600" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {syncHistory.slice(0, 5).map((sync) => (
                      <div key={sync.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          {getSyncStatusIcon(sync.status)}
                          <div>
                            <div className="font-medium">{sync.integration}</div>
                            <div className="text-sm text-gray-600">
                              {sync.type} • {formatNumber(sync.recordCount)} records
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-600">
                            {sync.timestamp.toLocaleTimeString()}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDuration(sync.duration)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Integrations Tab */}
          {activeTab === 'integrations' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {supportedIntegrations.map((integration) => {
                  const isConfigured = integrations[integration.id];
                  return (
                    <Card key={integration.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            {getIntegrationIcon(integration.type)}
                            <div>
                              <h4 className="font-medium">{integration.name}</h4>
                              <p className="text-sm text-gray-600 capitalize">
                                {integration.type.replace('_', ' ')}
                              </p>
                            </div>
                          </div>
                          {isConfigured && (
                            <Badge className={getStatusColor(isConfigured.status)}>
                              {isConfigured.status}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-4">{integration.description}</p>
                        <div className="flex items-center justify-between">
                          {isConfigured ? (
                            <div className="flex items-center space-x-2">
                              <Button size="sm" variant="outline">
                                <Settings className="w-3 h-3" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="primary"
                                onClick={() => handleSync(integration.id, 'default')}
                              >
                                <RefreshCw className="w-3 h-3 mr-1" />
                                Sync
                              </Button>
                            </div>
                          ) : (
                            <Button size="sm" variant="primary">
                              <Plus className="w-3 h-3 mr-1" />
                              Setup
                            </Button>
                          )}
                          {realTimeStatus[integration.id]?.connected && (
                            <div className="flex items-center space-x-1 text-green-600">
                              <Wifi className="w-4 h-4" />
                              <span className="text-xs">Live</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sync History Tab */}
          {activeTab === 'sync-history' && (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Integration
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Data Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Records
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Duration
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Timestamp
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredHistory.map((sync) => (
                      <tr key={sync.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {getIntegrationIcon(sync.type)}
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">{sync.integration}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {sync.type}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {getSyncStatusIcon(sync.status)}
                            <Badge className={`ml-2 ${getStatusColor(sync.status)}`}>
                              {sync.status}
                            </Badge>
                          </div>
                          {sync.error && (
                            <div className="text-xs text-red-600 mt-1">{sync.error}</div>
                          )}
                          {sync.warning && (
                            <div className="text-xs text-orange-600 mt-1">{sync.warning}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatNumber(sync.recordCount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDuration(sync.duration)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {sync.timestamp.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <Button size="sm" variant="ghost">
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Download className="w-3 h-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Real-time Tab */}
          {activeTab === 'real-time' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.entries(realTimeStatus).map(([systemId, status]) => (
                  <Card key={systemId}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          {status.connected ? (
                            <Wifi className="w-5 h-5 text-green-600" />
                          ) : (
                            <WifiOff className="w-5 h-5 text-red-600" />
                          )}
                          <div>
                            <h4 className="font-medium capitalize">{systemId.replace('_', ' ')}</h4>
                            <p className="text-sm text-gray-600">Real-time Connection</p>
                          </div>
                        </div>
                        <Badge className={status.connected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                          {status.connected ? 'Connected' : 'Disconnected'}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Last Heartbeat:</span>
                          <span>{status.lastHeartbeat.toLocaleTimeString()}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Connection Type:</span>
                          <span>WebSocket</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Data Rate:</span>
                          <span>{status.connected ? '~150 msg/min' : 'N/A'}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DataIntegrationDashboard;