/**
 * Data Room Automation
 * Comprehensive automated data room generation, document management, and access control
 */

import React, { useState, useEffect } from 'react';
import { 
  FolderOpen, 
  Shield, 
  Upload,
  Users,
  BarChart3,
  Plus,
  Search,
  Settings,
  Eye,
  Lock,
  CheckCircle,
  FileText,
  Share,
  Activity,
  Zap,
  Target,
  TrendingUp,
  Calendar
} from 'lucide-react';

// Layout Components
import Breadcrumb from '../components/ui/Breadcrumb';
import QuickActionToolbar from '../components/ui/QuickActionToolbar';
import PageToolbar from '../components/layout/PageToolbar';

import { dataRoomService } from '../services/dataRoomService.js';
import { DATA_ROOM_TYPE_CONFIG } from '../models/DataRoomModels.js';

const DataRoomAutomation = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dataRooms, setDataRooms] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [portfolioSummary, setPortfolioSummary] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    type: '',
    status: '',
    completion: ''
  });

  useEffect(() => {
    loadDataRoomData();
  }, []);

  const loadDataRoomData = async () => {
    try {
      setLoading(true);
      
      const [dataRoomsData, templatesData, summaryData, activityData] = await Promise.all([
        dataRoomService.getAllDataRooms(),
        dataRoomService.getAllTemplates(),
        dataRoomService.getPortfolioDataRoomSummary(),
        dataRoomService.getRecentActivity(10)
      ]);

      setDataRooms(dataRoomsData);
      setTemplates(templatesData);
      setPortfolioSummary(summaryData);
      setRecentActivity(activityData);
    } catch (error) {
      console.error('Error loading data room data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return 'text-success bg-success/10';
      case 'draft': return 'text-warning bg-warning/10';
      case 'archived': return 'text-muted-foreground bg-muted';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getCompletionColor = (percentage) => {
    if (percentage >= 90) return 'text-success';
    if (percentage >= 70) return 'text-primary';
    if (percentage >= 50) return 'text-warning';
    return 'text-destructive';
  };

  const filteredDataRooms = dataRooms.filter(dataRoom => {
    const matchesSearch = !searchQuery || 
      dataRoom.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dataRoom.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = !selectedFilters.type || dataRoom.type === selectedFilters.type;
    const matchesStatus = !selectedFilters.status || dataRoom.status === selectedFilters.status;
    
    const matchesCompletion = !selectedFilters.completion || 
      (selectedFilters.completion === 'complete' && dataRoom.completion_percentage === 100) ||
      (selectedFilters.completion === 'in_progress' && dataRoom.completion_percentage > 0 && dataRoom.completion_percentage < 100) ||
      (selectedFilters.completion === 'not_started' && dataRoom.completion_percentage === 0);

    return matchesSearch && matchesType && matchesStatus && matchesCompletion;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading Data Room Automation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Page Header */}
      <PageToolbar
        title="Data Room Automation"
        subtitle="Automated data room generation, document management, and access control"
        primaryActions={[
          { key: 'auto-generate', label: 'Auto-Generate', icon: 'Zap', onClick: () => console.log('Auto-Generate') },
          { key: 'new', label: 'New Data Room', icon: 'Plus', onClick: () => console.log('New Data Room') },
        ]}
        secondaryActions={[]}
      />
      {/* Breadcrumb under toolbar in padded container */}
      <div className="px-4 md:px-6 pt-4">
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/dashboard', icon: 'Home' },
            { label: 'Data Room Automation', path: '/data-room-automation', active: true }
          ]}
          className="mt-1"
        />
      </div>

      {/* Quiet summary band */}
      <div className="px-4 md:px-6 mt-4">
        <div className="surface">
          <div className="rhythm-card">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Total Data Rooms</div>
                <div className="text-2xl font-semibold">{portfolioSummary?.total_data_rooms ?? 0}</div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Avg Completion</div>
                <div className="text-2xl font-semibold">{portfolioSummary?.average_completion ?? 0}%</div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Total Documents</div>
                <div className="text-2xl font-semibold">{portfolioSummary?.total_documents ?? 0}</div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Active Users</div>
                <div className="text-2xl font-semibold">{portfolioSummary?.total_users ?? 0}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="px-4 md:px-6 mt-4">
        <div className="surface">
          <div className="rhythm-card">
            <div className="flex space-x-8 border-b border-border -mx-2">
              {[
                { id: 'overview', label: 'Portfolio Overview', icon: BarChart3 },
                { id: 'data_rooms', label: 'Data Rooms', icon: FolderOpen },
                { id: 'templates', label: 'Templates', icon: FileText },
                { id: 'access_control', label: 'Access Control', icon: Shield },
                { id: 'analytics', label: 'Analytics', icon: TrendingUp }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                  }`}
                >
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content area */}
      <div className="px-4 md:px-6 mt-6">
        <div className="surface">
          <div className="rhythm-card">
            {activeTab === 'overview' && (
              <DataRoomOverview 
                portfolioSummary={portfolioSummary}
                recentActivity={recentActivity}
                dataRooms={dataRooms}
                templates={templates}
              />
            )}

            {activeTab === 'data_rooms' && (
              <DataRoomsView
                dataRooms={filteredDataRooms}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
                formatFileSize={formatFileSize}
                getStatusColor={getStatusColor}
                getCompletionColor={getCompletionColor}
              />
            )}

            {activeTab === 'templates' && (
              <TemplatesView
                templates={templates}
                formatFileSize={formatFileSize}
              />
            )}

            {activeTab === 'access_control' && (
              <AccessControlView
                dataRooms={dataRooms}
                formatFileSize={formatFileSize}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsView
                dataRooms={dataRooms}
                portfolioSummary={portfolioSummary}
                getCompletionColor={getCompletionColor}
              />
            )}
          </div>
        </div>
      </div>

      {/* Quick Action Toolbar */}
      <QuickActionToolbar
        actions={[
          { key: 'auto-generate', label: 'Auto-Generate', icon: 'Zap', onClick: () => console.log('Auto-Generate') },
          { key: 'new', label: 'New Data Room', icon: 'Plus', onClick: () => console.log('New Data Room') },
          { key: 'bulk-upload', label: 'Bulk Upload', icon: 'Upload', onClick: () => console.log('Bulk Upload') },
          { key: 'analytics', label: 'View Analytics', icon: 'BarChart3', onClick: () => console.log('View Analytics') }
        ]}
      />
    </div>
  );
};

// Data Room Overview Component
const DataRoomOverview = ({ portfolioSummary, recentActivity, dataRooms, templates }) => {
  if (!portfolioSummary) return null;

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Data Rooms</p>
              <p className="text-2xl font-bold text-foreground">{portfolioSummary.total_data_rooms}</p>
            </div>
            <div className="bg-primary/10 p-3 rounded-lg">
              <FolderOpen className="h-6 w-6 text-primary" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-success">{portfolioSummary.by_status.published} published</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Avg Completion</p>
              <p className="text-2xl font-bold text-foreground">{portfolioSummary.average_completion}%</p>
            </div>
            <div className="bg-success/10 p-3 rounded-lg">
              <Target className="h-6 w-6 text-success" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp className="h-4 w-4 text-blue-500 mr-1" />
            <span className="text-muted-foreground">Completion rate</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Documents</p>
              <p className="text-2xl font-bold text-foreground">{portfolioSummary.total_documents}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <FileText className="h-6 w-6 text-primary" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Upload className="h-4 w-4 text-purple-500 mr-1" />
            <span className="text-muted-foreground">Across all rooms</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Users</p>
              <p className="text-2xl font-bold text-foreground">{portfolioSummary.total_users}</p>
            </div>
            <div className="bg-warning/10 p-3 rounded-lg">
              <Users className="h-6 w-6 text-warning" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Shield className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-muted-foreground">With access permissions</span>
          </div>
        </div>
      </div>

      {/* Status Distribution and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Data Room Status</h3>
          <div className="space-y-3">
            {Object.entries(portfolioSummary.by_status).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    status === 'published' ? 'bg-success/50' :
                    status === 'draft' ? 'bg-warning/50' : 'bg-muted/500'
                  }`}></div>
                  <span className="text-sm font-medium text-foreground capitalize">{status}</span>
                </div>
                <span className="text-sm text-foreground font-semibold">{count} rooms</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {recentActivity?.slice(0, 5).map((activity, index) => (
              <div key={activity.id || index} className="flex items-start space-x-3">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  activity.action === 'view' ? 'bg-primary/50' :
                  activity.action === 'download' ? 'bg-success/50' : 'bg-purple-500'
                }`}></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">
                    {activity.user_email} {activity.action}ed {activity.document_name ? 
                    `"${activity.document_name}"` : 'data room'} in {activity.data_room_name}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data Room Types Distribution */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Data Room Types</h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(portfolioSummary.by_type).map(([type, count]) => {
            const typeConfig = DATA_ROOM_TYPE_CONFIG[type];
            return (
              <div key={type} className="text-center p-4 border border-border rounded-lg">
                <div className="text-xl font-bold text-foreground mb-1">{count}</div>
                <div className="text-sm text-muted-foreground">{typeConfig?.name || type}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Data Rooms View Component
const DataRoomsView = ({ 
  dataRooms, 
  searchQuery, 
  setSearchQuery, 
  selectedFilters, 
  setSelectedFilters,
  formatFileSize,
  getStatusColor,
  getCompletionColor
}) => {
  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search data rooms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <select
              value={selectedFilters.type}
              onChange={(e) => setSelectedFilters(prev => ({ ...prev, type: e.target.value }))}
              className="border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Types</option>
              {Object.entries(DATA_ROOM_TYPE_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>{config.name}</option>
              ))}
            </select>
            
            <select
              value={selectedFilters.status}
              onChange={(e) => setSelectedFilters(prev => ({ ...prev, status: e.target.value }))}
              className="border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Status</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>

            <select
              value={selectedFilters.completion}
              onChange={(e) => setSelectedFilters(prev => ({ ...prev, completion: e.target.value }))}
              className="border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Completion</option>
              <option value="complete">Complete (100%)</option>
              <option value="in_progress">In Progress</option>
              <option value="not_started">Not Started</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Rooms Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {dataRooms.map(dataRoom => (
          <div key={dataRoom.id} className="bg-white rounded-lg shadow-sm border border-border hover:shadow-md transition-shadow">
            <div className="p-6">
              {/* Data Room Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-1">{dataRoom.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{dataRoom.description}</p>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(dataRoom.status)}`}>
                      {dataRoom.status}
                    </span>
                    <span className="px-2 py-1 bg-muted text-foreground rounded-full text-xs font-medium">
                      {DATA_ROOM_TYPE_CONFIG[dataRoom.type]?.name || dataRoom.type}
                    </span>
                  </div>
                </div>
              </div>

              {/* Completion Progress */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">Completion</span>
                  <span className={`text-sm font-semibold ${getCompletionColor(dataRoom.completion_percentage)}`}>
                    {dataRoom.completion_percentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${dataRoom.completion_percentage}%` }}
                  ></div>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-muted-foreground">Documents</p>
                  <p className="text-sm font-semibold text-foreground">{dataRoom.documents.length}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Sections</p>
                  <p className="text-sm font-semibold text-foreground">{dataRoom.sections.length}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Users</p>
                  <p className="text-sm font-semibold text-foreground">
                    {dataRoom.individual_access.filter(a => a.status === 'active').length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Views</p>
                  <p className="text-sm font-semibold text-foreground">
                    {dataRoom.view_analytics.total_views}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>
                    {dataRoom.published_at ? 
                      `Published ${new Date(dataRoom.published_at).toLocaleDateString()}` :
                      `Created ${new Date(dataRoom.created_at).toLocaleDateString()}`
                    }
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-1 text-gray-400 hover:text-muted-foreground">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button className="p-1 text-gray-400 hover:text-muted-foreground">
                    <Share className="h-4 w-4" />
                  </button>
                  <button className="p-1 text-gray-400 hover:text-muted-foreground">
                    <Settings className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {dataRooms.length === 0 && (
        <div className="text-center py-12">
          <FolderOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No data rooms found</h3>
          <p className="text-muted-foreground">Try adjusting your search or filter criteria.</p>
        </div>
      )}
    </div>
  );
};

// Templates View Component
const TemplatesView = ({ templates }) => {
  return (
    <div className="space-y-6">
      {/* Templates Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Data Room Templates</h2>
            <p className="text-muted-foreground">Pre-configured templates for different types of data rooms</p>
          </div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>New Template</span>
          </button>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {templates.map(template => (
          <div key={template.id} className="bg-white rounded-lg shadow-sm border border-border hover:shadow-md transition-shadow">
            <div className="p-6">
              {/* Template Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-1">{template.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{template.description}</p>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-primary/10 text-blue-800 rounded-full text-xs font-medium">
                      {DATA_ROOM_TYPE_CONFIG[template.type]?.name || template.type}
                    </span>
                    {template.is_public && (
                      <span className="px-2 py-1 bg-success/10 text-green-800 rounded-full text-xs font-medium">
                        Public
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Template Stats */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-muted-foreground">Usage Count</p>
                  <p className="text-sm font-semibold text-foreground">{template.usage_count}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Rating</p>
                  <p className="text-sm font-semibold text-foreground">{template.rating}/5.0</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Sections</p>
                  <p className="text-sm font-semibold text-foreground">{template.sections.length}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Category</p>
                  <p className="text-sm font-semibold text-foreground capitalize">{template.category}</p>
                </div>
              </div>

              {/* Template Tags */}
              {template.tags && template.tags.length > 0 && (
                <div className="mb-4">
                  <div className="flex flex-wrap gap-1">
                    {template.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="px-2 py-1 bg-muted text-foreground rounded text-xs">
                        {tag}
                      </span>
                    ))}
                    {template.tags.length > 3 && (
                      <span className="px-2 py-1 bg-muted text-foreground rounded text-xs">
                        +{template.tags.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="text-xs text-muted-foreground">
                  Created {new Date(template.created_at).toLocaleDateString()}
                </div>
                <div className="flex items-center space-x-2">
                  <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                    Use Template
                  </button>
                  <button className="text-primary hover:text-primary text-sm font-medium">
                    Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Access Control View Component
const AccessControlView = ({ dataRooms }) => {
  return (
    <div className="space-y-6">
      {/* Access Control Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Access Control</h2>
            <p className="text-muted-foreground">Manage user permissions and access logs across all data rooms</p>
          </div>
        </div>
      </div>

      {/* Access Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center space-x-3">
            <div className="bg-success/10 p-2 rounded-lg">
              <Users className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Active Users</p>
              <p className="text-xl font-bold text-foreground">
                {[...new Set(dataRooms.flatMap(dr => dr.individual_access.filter(a => a.status === 'active').map(a => a.user_id)))].length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center space-x-3">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Lock className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Secure Rooms</p>
              <p className="text-xl font-bold text-foreground">
                {dataRooms.filter(dr => dr.watermark_enabled).length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-2 rounded-lg">
              <Activity className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Access Logs</p>
              <p className="text-xl font-bold text-foreground">
                {dataRooms.reduce((sum, dr) => sum + dr.access_logs.length, 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Data Room Access List */}
      <div className="bg-white rounded-lg shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Data Room Access Management</h3>
          <p className="text-sm text-muted-foreground">Monitor and manage access permissions for each data room</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Data Room
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Active Users
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Security Level
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Recent Activity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dataRooms.slice(0, 10).map(dataRoom => (
                <tr key={dataRoom.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-foreground">{dataRoom.name}</div>
                      <div className="text-sm text-muted-foreground">{dataRoom.type}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-foreground">
                      {dataRoom.individual_access.filter(a => a.status === 'active').length} users
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {dataRoom.watermark_enabled && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-success/10 text-green-800">
                          Watermark
                        </span>
                      )}
                      {!dataRoom.download_enabled && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-blue-800">
                          No Download
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                    {dataRoom.last_accessed ? 
                      new Date(dataRoom.last_accessed).toLocaleDateString() : 
                      'No activity'
                    }
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-primary hover:text-blue-900 mr-3">
                      Manage Access
                    </button>
                    <button className="text-muted-foreground hover:text-foreground">
                      View Logs
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Analytics View Component
const AnalyticsView = ({ dataRooms, portfolioSummary, getCompletionColor }) => {
  return (
    <div className="space-y-6">
      {/* Analytics Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <BarChart3 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Data Room Analytics</h2>
            <p className="text-muted-foreground">Comprehensive usage analytics and insights</p>
          </div>
        </div>
      </div>

      {/* Analytics Charts Placeholder */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Usage Trends</h3>
        <div className="h-64 flex items-center justify-center border-2 border-dashed border-border rounded-lg">
          <div className="text-center">
            <BarChart3 className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-muted-foreground">Analytics chart would be displayed here</p>
            <p className="text-sm text-gray-400">Integration with charting library required</p>
          </div>
        </div>
      </div>

      {/* Completion Analytics */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Completion Analytics</h3>
        <div className="space-y-4">
          {dataRooms.slice(0, 8).map(dataRoom => (
            <div key={dataRoom.id} className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-foreground">{dataRoom.name}</h4>
                <span className={`text-sm font-semibold ${getCompletionColor(dataRoom.completion_percentage)}`}>
                  {dataRoom.completion_percentage}%
                </span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${dataRoom.completion_percentage}%` }}
                ></div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Documents:</span>
                  <span className="ml-1 font-medium">{dataRoom.documents.length}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Views:</span>
                  <span className="ml-1 font-medium">{dataRoom.view_analytics.total_views}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Users:</span>
                  <span className="ml-1 font-medium">
                    {dataRoom.individual_access.filter(a => a.status === 'active').length}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Action Toolbar */}
      <QuickActionToolbar
        actions={[
          { key: 'auto-generate', label: 'Auto-Generate Data Room', icon: 'Zap', onClick: () => console.log('Auto-Generate') },
          { key: 'new-template', label: 'Create Template', icon: 'FileText', onClick: () => console.log('Create Template') },
          { key: 'bulk-upload', label: 'Bulk Upload', icon: 'Upload', onClick: () => console.log('Bulk Upload') },
          { key: 'analytics', label: 'View Analytics', icon: 'BarChart3', onClick: () => console.log('View Analytics') }
        ]}
      />
    </div>
  );
};

export default DataRoomAutomation;
