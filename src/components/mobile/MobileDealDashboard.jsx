import React, { useState, useEffect } from 'react';
import { useSwipeable } from 'react-swipeable';
import DataClassificationBadge from '../security/DataClassificationBadge';
import { auditService } from '../../services/auditService';
import { 
  Building, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  FileText,
  BarChart3,
  Share2,
  Download,
  Eye,
  ChevronLeft,
  ChevronRight,
  Phone,
  Video,
  MessageSquare,
  Calendar,
  Bell,
  Search,
  Filter,
  More
} from 'lucide-react';

const MobileDealDashboard = ({ deals, currentUser, onDealSelect }) => {
  const [selectedDealIndex, setSelectedDealIndex] = useState(0);
  const [viewMode, setViewMode] = useState('cards'); // 'cards', 'list', 'summary'
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isLandscape, setIsLandscape] = useState(false);

  const selectedDeal = deals[selectedDealIndex] || null;

  useEffect(() => {
    // Handle orientation changes
    const handleOrientationChange = () => {
      setIsLandscape(window.innerHeight < window.innerWidth);
    };

    window.addEventListener('orientationchange', handleOrientationChange);
    window.addEventListener('resize', handleOrientationChange);
    
    // Initial check
    handleOrientationChange();

    return () => {
      window.removeEventListener('orientationchange', handleOrientationChange);
      window.removeEventListener('resize', handleOrientationChange);
    };
  }, []);

  useEffect(() => {
    // Log mobile access
    auditService.logUserAction('mobile_dashboard_access', {
      dealCount: deals.length,
      viewMode,
      device: 'mobile'
    });
  }, [deals.length, viewMode]);

  // Swipe handlers for deal navigation
  const swipeHandlers = useSwipeable({
    onSwipedLeft: () => {
      if (selectedDealIndex < deals.length - 1) {
        setSelectedDealIndex(selectedDealIndex + 1);
      }
    },
    onSwipedRight: () => {
      if (selectedDealIndex > 0) {
        setSelectedDealIndex(selectedDealIndex - 1);
      }
    },
    trackMouse: true
  });

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    }
    return `$${(value / 1000).toFixed(0)}K`;
  };

  const getDealStatusColor = (status) => {
    const colors = {
      'prospecting': 'bg-blue-100 text-blue-800',
      'ioi_submitted': 'bg-yellow-100 text-yellow-800',
      'loi_signed': 'bg-orange-100 text-orange-800',
      'due_diligence': 'bg-purple-100 text-purple-800',
      'negotiation': 'bg-indigo-100 text-indigo-800',
      'closing': 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const quickActions = [
    { 
      id: 'call', 
      label: 'Call', 
      icon: Phone, 
      action: () => console.log('Initiating call'),
      color: 'bg-green-500' 
    },
    { 
      id: 'video', 
      label: 'Video', 
      icon: Video, 
      action: () => console.log('Starting video call'),
      color: 'bg-blue-500' 
    },
    { 
      id: 'message', 
      label: 'Message', 
      icon: MessageSquare, 
      action: () => console.log('Opening messages'),
      color: 'bg-purple-500' 
    },
    { 
      id: 'schedule', 
      label: 'Schedule', 
      icon: Calendar, 
      action: () => console.log('Opening calendar'),
      color: 'bg-orange-500' 
    }
  ];

  const renderDealCard = (deal, index) => {
    return (
      <div 
        key={deal.id}
        className="bg-white rounded-lg shadow-sm border p-4 mb-3 active:bg-gray-50 transition-colors"
        onClick={() => onDealSelect?.(deal)}
      >
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{deal.name}</h3>
            <p className="text-sm text-gray-600 truncate">{deal.target_company}</p>
          </div>
          <div className="flex items-center space-x-2 ml-2">
            <DataClassificationBadge 
              classification={deal.classification || 'confidential'} 
              size="xs"
              showIcon={false}
            />
            <span className={`px-2 py-1 text-xs rounded-full ${getDealStatusColor(deal.status)}`}>
              {deal.status?.replace('_', ' ').toUpperCase()}
            </span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-3">
          <div>
            <p className="text-xs text-gray-500">Deal Size</p>
            <p className="font-semibold text-gray-900">{formatCurrency(deal.deal_size_usd)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Expected IRR</p>
            <p className="font-semibold text-gray-900">
              {deal.expected_irr ? `${deal.expected_irr}%` : 'TBD'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {deal.risk_level && (
              <div className="flex items-center space-x-1">
                <AlertTriangle className={`h-3 w-3 ${
                  deal.risk_level === 'high' ? 'text-red-500' : 
                  deal.risk_level === 'medium' ? 'text-yellow-500' : 'text-green-500'
                }`} />
                <span className="text-xs text-gray-600 capitalize">{deal.risk_level}</span>
              </div>
            )}
            
            {deal.deal_score && (
              <div className="flex items-center space-x-1">
                <BarChart3 className="h-3 w-3 text-blue-500" />
                <span className="text-xs text-gray-600">{deal.deal_score}/100</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <button 
              className="p-1 text-gray-400 hover:text-gray-600"
              onClick={(e) => {
                e.stopPropagation();
                setShowQuickActions(!showQuickActions);
              }}
            >
              <More className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderDetailedView = () => {
    if (!selectedDeal) return null;

    return (
      <div {...swipeHandlers} className="space-y-4">
        {/* Navigation */}
        <div className="flex items-center justify-between bg-white rounded-lg p-3 shadow-sm">
          <button
            onClick={() => setSelectedDealIndex(Math.max(0, selectedDealIndex - 1))}
            disabled={selectedDealIndex === 0}
            className="p-2 text-gray-400 disabled:opacity-50"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          
          <div className="text-center">
            <p className="text-sm font-medium text-gray-900">{selectedDeal.name}</p>
            <p className="text-xs text-gray-500">{selectedDealIndex + 1} of {deals.length}</p>
          </div>
          
          <button
            onClick={() => setSelectedDealIndex(Math.min(deals.length - 1, selectedDealIndex + 1))}
            disabled={selectedDealIndex === deals.length - 1}
            className="p-2 text-gray-400 disabled:opacity-50"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Deal Overview */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{selectedDeal.name}</h2>
              <p className="text-gray-600">{selectedDeal.target_company}</p>
            </div>
            <DataClassificationBadge 
              classification={selectedDeal.classification || 'confidential'} 
              size="sm"
            />
          </div>
          
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-1">
                <DollarSign className="h-4 w-4 text-green-600" />
                <span className="text-xs font-medium text-gray-600">Deal Size</span>
              </div>
              <p className="text-lg font-bold text-gray-900">
                {formatCurrency(selectedDeal.deal_size_usd)}
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-1">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                <span className="text-xs font-medium text-gray-600">Expected IRR</span>
              </div>
              <p className="text-lg font-bold text-gray-900">
                {selectedDeal.expected_irr ? `${selectedDeal.expected_irr}%` : 'TBD'}
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-1">
                <BarChart3 className="h-4 w-4 text-purple-600" />
                <span className="text-xs font-medium text-gray-600">Deal Score</span>
              </div>
              <p className="text-lg font-bold text-gray-900">
                {selectedDeal.deal_score ? `${selectedDeal.deal_score}/100` : 'N/A'}
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-1">
                <AlertTriangle className={`h-4 w-4 ${
                  selectedDeal.risk_level === 'high' ? 'text-red-600' : 
                  selectedDeal.risk_level === 'medium' ? 'text-yellow-600' : 'text-green-600'
                }`} />
                <span className="text-xs font-medium text-gray-600">Risk Level</span>
              </div>
              <p className="text-lg font-bold text-gray-900 capitalize">
                {selectedDeal.risk_level || 'Not Assessed'}
              </p>
            </div>
          </div>
          
          {/* Status and Timeline */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Current Status</span>
              <span className={`px-2 py-1 text-xs rounded-full ${getDealStatusColor(selectedDeal.status)}`}>
                {selectedDeal.status?.replace('_', ' ').toUpperCase()}
              </span>
            </div>
            
            {selectedDeal.expected_close_date && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Expected Close</span>
                <span className="text-sm text-gray-900">
                  {new Date(selectedDeal.expected_close_date).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-medium text-gray-900 mb-3">Quick Actions</h3>
          <div className="grid grid-cols-4 gap-3">
            {quickActions.map(action => (
              <button
                key={action.id}
                onClick={() => {
                  action.action();
                  auditService.logUserAction('mobile_quick_action', {
                    action: action.id,
                    dealId: selectedDeal.id
                  });
                }}
                className={`${action.color} text-white rounded-lg p-3 flex flex-col items-center space-y-1 active:scale-95 transition-transform`}
              >
                <action.icon className="h-5 w-5" />
                <span className="text-xs font-medium">{action.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-medium text-gray-900 mb-3">Recent Activity</h3>
          <div className="space-y-3">
            {[
              { action: 'Uploaded financial documents', time: '2 hours ago', icon: FileText },
              { action: 'Updated deal score', time: '1 day ago', icon: BarChart3 },
              { action: 'Added team member', time: '3 days ago', icon: Users }
            ].map((activity, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="bg-gray-100 rounded-full p-2">
                  <activity.icon className="h-4 w-4 text-gray-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900">{activity.action}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderListView = () => {
    return (
      <div className="space-y-1">
        {deals.map((deal, index) => (
          <div
            key={deal.id}
            className="bg-white border-b last:border-b-0 p-3 active:bg-gray-50"
            onClick={() => onDealSelect?.(deal)}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">{deal.name}</h3>
                <p className="text-sm text-gray-600 truncate">{deal.target_company}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">{formatCurrency(deal.deal_size_usd)}</p>
                <span className={`inline-block px-2 py-1 text-xs rounded ${getDealStatusColor(deal.status)}`}>
                  {deal.status?.replace('_', ' ').toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Deal Dashboard</h1>
            <p className="text-sm text-gray-600">{deals.length} active deals</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <Search className="h-5 w-5" />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <Filter className="h-5 w-5" />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600 relative">
              <Bell className="h-5 w-5" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {notifications.length}
                </span>
              )}
            </button>
          </div>
        </div>
        
        {/* View Mode Selector */}
        <div className="flex border-t bg-gray-50">
          {['cards', 'list', 'detailed'].map(mode => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`flex-1 py-2 text-sm font-medium ${
                viewMode === mode 
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-white' 
                  : 'text-gray-600'
              }`}
            >
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {viewMode === 'cards' && (
          <div>
            {deals.map((deal, index) => renderDealCard(deal, index))}
          </div>
        )}
        
        {viewMode === 'list' && renderListView()}
        
        {viewMode === 'detailed' && renderDetailedView()}
      </div>

      {/* Bottom Navigation for landscape mode */}
      {isLandscape && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around py-2">
          {quickActions.map(action => (
            <button
              key={action.id}
              onClick={action.action}
              className="flex flex-col items-center space-y-1 p-2"
            >
              <action.icon className="h-5 w-5 text-gray-600" />
              <span className="text-xs text-gray-600">{action.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default MobileDealDashboard;