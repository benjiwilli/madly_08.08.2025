import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import { 
  Database, 
  Cloud, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  Plus, 
  Settings, 
  Trash2, 
  CheckCircle, 
  AlertCircle, 
  XCircle, 
  Eye,
  EyeOff,
  Download,
  Upload,
  Activity
} from 'lucide-react';

// Data Connection Types
const CONNECTION_TYPES = {
  SPREADSHEET: 'spreadsheet',
  DATABASE: 'database',
  API: 'api',
  CLOUD_STORAGE: 'cloud_storage',
  ERP: 'erp',
  CRM: 'crm',
  FILE_UPLOAD: 'file_upload',
  WEBHOOK: 'webhook'
};

const DATA_SOURCES = [
  {
    id: 'excel',
    name: 'Excel/CSV Files',
    type: CONNECTION_TYPES.SPREADSHEET,
    icon: '📊',
    description: 'Import data from Excel spreadsheets and CSV files',
    category: 'files'
  },
  {
    id: 'mysql',
    name: 'MySQL Database',
    type: CONNECTION_TYPES.DATABASE,
    icon: '🗄️',
    description: 'Connect to MySQL databases',
    category: 'databases'
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    type: CONNECTION_TYPES.DATABASE,
    icon: '🐘',
    description: 'Connect to PostgreSQL databases',
    category: 'databases'
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    type: CONNECTION_TYPES.CRM,
    icon: '☁️',
    description: 'Sync deal and contact data from Salesforce',
    category: 'crm'
  },
  {
    id: 'rest_api',
    name: 'REST API',
    type: CONNECTION_TYPES.API,
    icon: '🔗',
    description: 'Connect to any REST API endpoint',
    category: 'apis'
  },
  {
    id: 'quickbooks',
    name: 'QuickBooks',
    type: CONNECTION_TYPES.ERP,
    icon: '💼',
    description: 'Financial data from QuickBooks',
    category: 'erp'
  },
  {
    id: 'google_sheets',
    name: 'Google Sheets',
    type: CONNECTION_TYPES.CLOUD_STORAGE,
    icon: '📋',
    description: 'Real-time data from Google Sheets',
    category: 'cloud'
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    type: CONNECTION_TYPES.CLOUD_STORAGE,
    icon: '📦',
    description: 'Files from Dropbox storage',
    category: 'cloud'
  },
  {
    id: 'webhook',
    name: 'Webhook',
    type: CONNECTION_TYPES.WEBHOOK,
    icon: '🔔',
    description: 'Receive data via webhooks',
    category: 'realtime'
  }
];

// Connection Status Component
const ConnectionStatus = ({ status, lastSync, error }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return {
          icon: CheckCircle,
          color: 'text-emerald-600',
          bgColor: 'bg-emerald-50',
          label: 'Connected'
        };
      case 'connecting':
        return {
          icon: RefreshCw,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          label: 'Connecting'
        };
      case 'error':
        return {
          icon: XCircle,
          color: 'text-rose-600',
          bgColor: 'bg-rose-50',
          label: 'Error'
        };
      case 'warning':
        return {
          icon: AlertCircle,
          color: 'text-amber-600',
          bgColor: 'bg-amber-50',
          label: 'Warning'
        };
      default:
        return {
          icon: WifiOff,
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          label: 'Disconnected'
        };
    }
  };

  const config = getStatusConfig();
  const IconComponent = config.icon;

  return (
    <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${config.bgColor}`}>
      <IconComponent 
        className={`w-4 h-4 ${config.color} ${status === 'connecting' ? 'animate-spin' : ''}`} 
      />
      <div className="flex-1 min-w-0">
        <div className={`text-sm font-medium ${config.color}`}>
          {config.label}
        </div>
        {lastSync && (
          <div className="text-xs text-muted-foreground">
            Last sync: {new Date(lastSync).toLocaleString()}
          </div>
        )}
        {error && (
          <div className="text-xs text-rose-600 truncate">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

// Connection Card Component
const ConnectionCard = ({ 
  connection, 
  onEdit, 
  onDelete, 
  onTest, 
  onSync, 
  onToggle 
}) => {
  const dataSource = DATA_SOURCES.find(ds => ds.id === connection.sourceId);
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{dataSource?.icon || '📊'}</span>
            <div>
              <CardTitle className="text-lg">{connection.name}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {dataSource?.name || 'Unknown Source'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onToggle(connection.id)}
            >
              {connection.isActive ? <Eye size={16} /> : <EyeOff size={16} />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(connection)}
            >
              <Settings size={16} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(connection.id)}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 size={16} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <ConnectionStatus 
          status={connection.status} 
          lastSync={connection.lastSync}
          error={connection.error}
        />
        
        <div className="flex items-center justify-between text-sm">
          <div className="space-y-1">
            <div className="text-muted-foreground">Records: {connection.recordCount?.toLocaleString() || 0}</div>
            <div className="text-muted-foreground">Sync freq: {connection.syncFrequency || 'Manual'}</div>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onTest(connection.id)}
              disabled={!connection.isActive}
            >
              Test
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => onSync(connection.id)}
              disabled={!connection.isActive}
            >
              Sync
            </Button>
          </div>
        </div>
        
        {connection.description && (
          <p className="text-sm text-muted-foreground">
            {connection.description}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

// Add/Edit Connection Modal
const ConnectionModal = ({ 
  isOpen, 
  onClose, 
  connection, 
  onSave 
}) => {
  const [formData, setFormData] = useState({
    name: '',
    sourceId: '',
    description: '',
    config: {},
    syncFrequency: 'hourly',
    isActive: true
  });

  const [selectedSource, setSelectedSource] = useState(null);
  const [isAdvanced, setIsAdvanced] = useState(false);

  useEffect(() => {
    if (connection) {
      setFormData(connection);
      setSelectedSource(DATA_SOURCES.find(ds => ds.id === connection.sourceId));
    } else {
      setFormData({
        name: '',
        sourceId: '',
        description: '',
        config: {},
        syncFrequency: 'hourly',
        isActive: true
      });
      setSelectedSource(null);
    }
  }, [connection, isOpen]);

  const handleSourceSelect = (sourceId) => {
    const source = DATA_SOURCES.find(ds => ds.id === sourceId);
    setSelectedSource(source);
    setFormData(prev => ({
      ...prev,
      sourceId,
      name: prev.name || source?.name || ''
    }));
  };

  const handleConfigChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      config: {
        ...prev.config,
        [key]: value
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: connection?.id || `conn-${Date.now()}`,
      status: 'disconnected',
      createdAt: connection?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    onClose();
  };

  const renderConfigFields = () => {
    if (!selectedSource) return null;

    switch (selectedSource.type) {
      case CONNECTION_TYPES.DATABASE:
        return (
          <div className="space-y-4">
            <Input
              label="Host"
              value={formData.config.host || ''}
              onChange={(e) => handleConfigChange('host', e.target.value)}
              placeholder="localhost"
              required
            />
            <Input
              label="Port"
              type="number"
              value={formData.config.port || ''}
              onChange={(e) => handleConfigChange('port', e.target.value)}
              placeholder="3306"
            />
            <Input
              label="Database Name"
              value={formData.config.database || ''}
              onChange={(e) => handleConfigChange('database', e.target.value)}
              required
            />
            <Input
              label="Username"
              value={formData.config.username || ''}
              onChange={(e) => handleConfigChange('username', e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              value={formData.config.password || ''}
              onChange={(e) => handleConfigChange('password', e.target.value)}
              required
            />
          </div>
        );

      case CONNECTION_TYPES.API:
        return (
          <div className="space-y-4">
            <Input
              label="API Endpoint"
              value={formData.config.endpoint || ''}
              onChange={(e) => handleConfigChange('endpoint', e.target.value)}
              placeholder="https://api.example.com/data"
              required
            />
            <Input
              label="API Key"
              type="password"
              value={formData.config.apiKey || ''}
              onChange={(e) => handleConfigChange('apiKey', e.target.value)}
            />
            <Select
              label="Authentication Method"
              value={formData.config.authMethod || 'bearer'}
              onChange={(value) => handleConfigChange('authMethod', value)}
              options={[
                { value: 'bearer', label: 'Bearer Token' },
                { value: 'basic', label: 'Basic Auth' },
                { value: 'oauth', label: 'OAuth 2.0' }
              ]}
            />
          </div>
        );

      case CONNECTION_TYPES.CLOUD_STORAGE:
        return (
          <div className="space-y-4">
            <Input
              label="Access Token"
              type="password"
              value={formData.config.accessToken || ''}
              onChange={(e) => handleConfigChange('accessToken', e.target.value)}
              required
            />
            <Input
              label="Folder Path"
              value={formData.config.folderPath || ''}
              onChange={(e) => handleConfigChange('folderPath', e.target.value)}
              placeholder="/data"
            />
          </div>
        );

      case CONNECTION_TYPES.SPREADSHEET:
        return (
          <div className="space-y-4">
            <div className="p-4 border-2 border-dashed border-border rounded-lg text-center">
              <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Drag and drop files here or click to browse
              </p>
              <Button variant="outline" size="sm" className="mt-2">
                Select Files
              </Button>
            </div>
          </div>
        );

      default:
        return (
          <div className="p-4 bg-muted/20 rounded-lg">
            <p className="text-sm text-muted-foreground">
              Configuration options will appear here based on the selected data source.
            </p>
          </div>
        );
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between p-6 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground">
              {connection ? 'Edit Connection' : 'Add Data Connection'}
            </h3>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ✕
            </Button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)] space-y-6">
            {/* Data Source Selection */}
            <div>
              <label className="text-sm font-medium text-foreground mb-3 block">
                Data Source
              </label>
              <div className="grid grid-cols-2 gap-3">
                {DATA_SOURCES.map((source) => (
                  <button
                    key={source.id}
                    type="button"
                    onClick={() => handleSourceSelect(source.id)}
                    className={`p-3 text-left border rounded-lg transition-all hover:border-primary/50 ${
                      selectedSource?.id === source.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border'
                    }`}
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-lg">{source.icon}</span>
                      <span className="text-sm font-medium">{source.name}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {source.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Basic Configuration */}
            <div className="space-y-4">
              <Input
                label="Connection Name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="My Data Connection"
                required
              />
              
              <Input
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Brief description of this connection"
              />
              
              <Select
                label="Sync Frequency"
                value={formData.syncFrequency}
                onChange={(value) => setFormData(prev => ({ ...prev, syncFrequency: value }))}
                options={[
                  { value: 'manual', label: 'Manual' },
                  { value: 'hourly', label: 'Every Hour' },
                  { value: 'daily', label: 'Daily' },
                  { value: 'weekly', label: 'Weekly' }
                ]}
              />
            </div>

            {/* Source-specific Configuration */}
            {selectedSource && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-medium text-foreground">
                    Connection Settings
                  </h4>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsAdvanced(!isAdvanced)}
                  >
                    {isAdvanced ? 'Basic' : 'Advanced'}
                  </Button>
                </div>
                {renderConfigFields()}
              </div>
            )}

            {/* Advanced Options */}
            {isAdvanced && (
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-foreground">Advanced Options</h4>
                <Input
                  label="Timeout (seconds)"
                  type="number"
                  value={formData.config.timeout || 30}
                  onChange={(e) => handleConfigChange('timeout', parseInt(e.target.value))}
                />
                <Input
                  label="Retry Attempts"
                  type="number"
                  value={formData.config.retries || 3}
                  onChange={(e) => handleConfigChange('retries', parseInt(e.target.value))}
                />
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="validateCertificates"
                    checked={formData.config.validateCertificates !== false}
                    onChange={(e) => handleConfigChange('validateCertificates', e.target.checked)}
                  />
                  <label htmlFor="validateCertificates" className="text-sm text-foreground">
                    Validate SSL Certificates
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end space-x-2 p-6 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!formData.name || !selectedSource}
            >
              {connection ? 'Update' : 'Add'} Connection
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Main Data Connectivity Hub Component
const DataConnectivityHub = () => {
  const [connections, setConnections] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingConnection, setEditingConnection] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Load connections from localStorage on component mount
  useEffect(() => {
    const savedConnections = localStorage.getItem('data_connections');
    if (savedConnections) {
      try {
        setConnections(JSON.parse(savedConnections));
      } catch (error) {
        console.error('Failed to load connections:', error);
      }
    } else {
      // Initialize with sample connections
      setConnections([
        {
          id: 'conn-1',
          name: 'Portfolio Database',
          sourceId: 'mysql',
          description: 'Main portfolio and deal data',
          status: 'connected',
          isActive: true,
          recordCount: 1247,
          syncFrequency: 'hourly',
          lastSync: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          config: { host: 'db.company.com', database: 'portfolio' },
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'conn-2',
          name: 'Market Data Feed',
          sourceId: 'rest_api',
          description: 'Real-time market and benchmark data',
          status: 'connected',
          isActive: true,
          recordCount: 5643,
          syncFrequency: 'hourly',
          lastSync: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          config: { endpoint: 'https://api.marketdata.com/v1' },
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'conn-3',
          name: 'Financial Reports',
          sourceId: 'excel',
          description: 'Monthly financial reports from portfolio companies',
          status: 'warning',
          isActive: true,
          recordCount: 234,
          syncFrequency: 'manual',
          lastSync: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          error: 'Some files could not be processed',
          config: {},
          createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]);
    }
  }, []);

  // Save connections to localStorage whenever connections change
  useEffect(() => {
    localStorage.setItem('data_connections', JSON.stringify(connections));
  }, [connections]);

  const filteredConnections = connections.filter(conn => {
    const matchesSearch = conn.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conn.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filter === 'all') return matchesSearch;
    if (filter === 'active') return matchesSearch && conn.isActive;
    if (filter === 'connected') return matchesSearch && conn.status === 'connected';
    if (filter === 'error') return matchesSearch && conn.status === 'error';
    
    return matchesSearch;
  });

  const handleAddConnection = () => {
    setEditingConnection(null);
    setShowModal(true);
  };

  const handleEditConnection = (connection) => {
    setEditingConnection(connection);
    setShowModal(true);
  };

  const handleSaveConnection = (connectionData) => {
    setConnections(prev => {
      const existingIndex = prev.findIndex(c => c.id === connectionData.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = connectionData;
        return updated;
      } else {
        return [...prev, connectionData];
      }
    });
  };

  const handleDeleteConnection = (connectionId) => {
    // Use modern browser API instead of confirm
    if (window.confirm && window.confirm('Are you sure you want to delete this connection?')) {
      setConnections(prev => prev.filter(c => c.id !== connectionId));
    }
  };

  const handleToggleConnection = (connectionId) => {
    setConnections(prev => prev.map(c => 
      c.id === connectionId ? { ...c, isActive: !c.isActive } : c
    ));
  };

  const handleTestConnection = async (connectionId) => {
    setConnections(prev => prev.map(c => 
      c.id === connectionId ? { ...c, status: 'connecting' } : c
    ));

    // Simulate test connection
    setTimeout(() => {
      setConnections(prev => prev.map(c => 
        c.id === connectionId ? { 
          ...c, 
          status: Math.random() > 0.2 ? 'connected' : 'error',
          error: Math.random() > 0.2 ? null : 'Connection test failed'
        } : c
      ));
    }, 2000);
  };

  const handleSyncConnection = async (connectionId) => {
    setConnections(prev => prev.map(c => 
      c.id === connectionId ? { ...c, status: 'connecting' } : c
    ));

    // Simulate sync
    setTimeout(() => {
      setConnections(prev => prev.map(c => 
        c.id === connectionId ? { 
          ...c, 
          status: 'connected',
          lastSync: new Date().toISOString(),
          recordCount: Math.floor(Math.random() * 1000) + 500
        } : c
      ));
    }, 3000);
  };

  const getConnectionStats = () => {
    return {
      total: connections.length,
      active: connections.filter(c => c.isActive).length,
      connected: connections.filter(c => c.status === 'connected').length,
      errors: connections.filter(c => c.status === 'error').length
    };
  };

  const stats = getConnectionStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Data Connectivity Hub</h2>
          <p className="text-muted-foreground">
            Manage external data sources and integrations
          </p>
        </div>
        <Button onClick={handleAddConnection} className="flex items-center space-x-2">
          <Plus size={16} />
          <span>Add Connection</span>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Connections</p>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-emerald-600" />
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-foreground">{stats.active}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Wifi className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Connected</p>
                <p className="text-2xl font-bold text-foreground">{stats.connected}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-rose-600" />
              <div>
                <p className="text-sm text-muted-foreground">Errors</p>
                <p className="text-2xl font-bold text-foreground">{stats.errors}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Select
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All Connections' },
              { value: 'active', label: 'Active Only' },
              { value: 'connected', label: 'Connected' },
              { value: 'error', label: 'Errors' }
            ]}
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Search connections..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-64"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              connections.forEach(conn => {
                if (conn.isActive) {
                  handleSyncConnection(conn.id);
                }
              });
            }}
          >
            <RefreshCw size={16} />
            Sync All
          </Button>
        </div>
      </div>

      {/* Connections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredConnections.map((connection) => (
          <ConnectionCard
            key={connection.id}
            connection={connection}
            onEdit={handleEditConnection}
            onDelete={handleDeleteConnection}
            onTest={handleTestConnection}
            onSync={handleSyncConnection}
            onToggle={handleToggleConnection}
          />
        ))}
      </div>

      {/* Empty State */}
      {filteredConnections.length === 0 && (
        <div className="text-center py-12">
          <Database className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            {searchTerm ? 'No connections found' : 'No data connections'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm 
              ? 'Try adjusting your search or filters' 
              : 'Connect external data sources to enhance your analytics'
            }
          </p>
          {!searchTerm && (
            <Button onClick={handleAddConnection}>
              Add Your First Connection
            </Button>
          )}
        </div>
      )}

      {/* Add/Edit Connection Modal */}
      <ConnectionModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        connection={editingConnection}
        onSave={handleSaveConnection}
      />
    </div>
  );
};

export default DataConnectivityHub;