/**
 * Mobile Decision Hub
 * Comprehensive mobile interface for on-the-go deal decision making with offline capabilities
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Phone,
  Video,
  MessageSquare,
  FileText,
  Download,
  Upload,
  Share2,
  Star,
  ThumbsUp,
  ThumbsDown,
  Calendar,
  BarChart3,
  PieChart,
  Target,
  Zap,
  Wifi,
  WifiOff,
  Battery,
  Signal,
  Mic,
  Camera,
  MapPin,
  Globe,
  Bookmark,
  Filter,
  Search,
  Menu,
  ArrowLeft,
  ArrowRight,
  MoreVertical,
  PlayCircle,
  PauseCircle,
  Maximize,
  Minimize,
  Settings,
  Bell,
  Eye,
  EyeOff,
  Lock,
  Unlock
} from 'lucide-react';

const MobileDecisionHub = ({ 
  deals = [], 
  currentUser, 
  onDecision, 
  onDealUpdate,
  isOffline = false 
}) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [decisionMode, setDecisionMode] = useState(false);
  const [quickDecisions, setQuickDecisions] = useState([]);
  const [offlineQueue, setOfflineQueue] = useState([]);
  const [batteryLevel, setBatteryLevel] = useState(100);
  const [connectionStatus, setConnectionStatus] = useState('online');
  const [locationAccess, setLocationAccess] = useState(false);
  const [voiceRecording, setVoiceRecording] = useState(false);
  const [fullScreenMode, setFullScreenMode] = useState(false);
  const [secureMode, setSecureMode] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [recentActions, setRecentActions] = useState([]);
  const [favorites, setFavorites] = useState(new Set());
  const [analytics, setAnalytics] = useState({});
  
  const voiceRecorder = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    // Check device capabilities
    checkDeviceCapabilities();
    // Load offline data
    loadOfflineData();
    // Setup real-time updates
    setupRealTimeUpdates();
    // Monitor connection
    monitorConnection();
    
    return () => {
      cleanupResources();
    };
  }, []);

  const checkDeviceCapabilities = async () => {
    // Check battery API
    if ('getBattery' in navigator) {
      const battery = await navigator.getBattery();
      setBatteryLevel(Math.round(battery.level * 100));
      
      battery.addEventListener('levelchange', () => {
        setBatteryLevel(Math.round(battery.level * 100));
      });
    }

    // Check geolocation
    if ('geolocation' in navigator) {
      navigator.permissions.query({ name: 'geolocation' }).then(result => {
        setLocationAccess(result.state === 'granted');
      });
    }

    // Check media capabilities
    if ('mediaDevices' in navigator) {
      navigator.mediaDevices.enumerateDevices().then(devices => {
        const hasCamera = devices.some(device => device.kind === 'videoinput');
        const hasMicrophone = devices.some(device => device.kind === 'audioinput');
        console.log('Media capabilities:', { hasCamera, hasMicrophone });
      });
    }
  };

  const loadOfflineData = () => {
    // Load cached data for offline use
    const cachedDeals = localStorage.getItem('cached_deals');
    const cachedDecisions = localStorage.getItem('offline_decisions');
    
    if (cachedDeals) {
      // Use cached data when offline
    }
    
    if (cachedDecisions) {
      setOfflineQueue(JSON.parse(cachedDecisions));
    }
  };

  const setupRealTimeUpdates = () => {
    // Setup WebSocket or EventSource for real-time updates
    if (!isOffline) {
      // Real-time connection logic would go here
    }
  };

  const monitorConnection = () => {
    const updateConnectionStatus = () => {
      setConnectionStatus(navigator.onLine ? 'online' : 'offline');
    };

    window.addEventListener('online', updateConnectionStatus);
    window.addEventListener('offline', updateConnectionStatus);
    
    updateConnectionStatus();
  };

  const cleanupResources = () => {
    if (voiceRecorder.current && voiceRecording) {
      stopVoiceRecording();
    }
    
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
    }
  };

  const handleQuickDecision = async (dealId, decision, confidence = 1.0) => {
    const decisionData = {
      id: Date.now(),
      dealId,
      decision, // 'approve', 'reject', 'hold', 'request_info'
      confidence,
      timestamp: new Date(),
      location: locationAccess ? await getCurrentLocation() : null,
      context: {
        batteryLevel,
        connectionStatus,
        deviceType: 'mobile'
      }
    };

    if (isOffline || connectionStatus === 'offline') {
      // Queue for later sync
      setOfflineQueue(prev => [...prev, decisionData]);
      localStorage.setItem('offline_decisions', JSON.stringify([...offlineQueue, decisionData]));
    } else {
      // Submit immediately
      try {
        await onDecision?.(decisionData);
        setRecentActions(prev => [decisionData, ...prev.slice(0, 9)]);
      } catch (error) {
        // Fallback to offline queue
        setOfflineQueue(prev => [...prev, decisionData]);
      }
    }

    setQuickDecisions(prev => [...prev, decisionData]);
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceRecorder.current = new MediaRecorder(stream);
      
      voiceRecorder.current.ondataavailable = (event) => {
        // Handle voice data
        console.log('Voice data available:', event.data);
      };
      
      voiceRecorder.current.start();
      setVoiceRecording(true);
    } catch (error) {
      console.error('Failed to start voice recording:', error);
    }
  };

  const stopVoiceRecording = () => {
    if (voiceRecorder.current && voiceRecording) {
      voiceRecorder.current.stop();
      voiceRecorder.current.stream.getTracks().forEach(track => track.stop());
      setVoiceRecording(false);
    }
  };

  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      if (!locationAccess) {
        reject(new Error('Location access not granted'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        position => resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        }),
        error => reject(error),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  };

  const toggleFavorite = (dealId) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(dealId)) {
        newFavorites.delete(dealId);
      } else {
        newFavorites.add(dealId);
      }
      return newFavorites;
    });
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value.toLocaleString()}`;
  };

  const getDecisionColor = (decision) => {
    const colors = {
      approve: 'bg-green-500 text-white',
      reject: 'bg-red-500 text-white',
      hold: 'bg-yellow-500 text-white',
      request_info: 'bg-blue-500 text-white'
    };
    return colors[decision] || 'bg-gray-500 text-white';
  };

  const renderDashboard = () => (
    <div className="space-y-4">
      {/* Status Bar */}
      <div className="bg-white rounded-lg p-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1">
              {connectionStatus === 'online' ? (
                <Wifi className="w-4 h-4 text-success" />
              ) : (
                <WifiOff className="w-4 h-4 text-destructive" />
              )}
              <span className="text-xs text-gray-600 capitalize">{connectionStatus}</span>
            </div>
            
            <div className="flex items-center space-x-1">
              <Battery className={`w-4 h-4 ${batteryLevel > 20 ? 'text-success' : 'text-destructive'}`} />
              <span className="text-xs text-gray-600">{batteryLevel}%</span>
            </div>
            
            {locationAccess && (
              <MapPin className="w-4 h-4 text-primary" />
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSecureMode(!secureMode)}
              className="p-1"
            >
              {secureMode ? (
                <Lock className="w-4 h-4 text-destructive" />
              ) : (
                <Unlock className="w-4 h-4 text-gray-600" />
              )}
            </button>
            
            <button
              onClick={() => setFullScreenMode(!fullScreenMode)}
              className="p-1"
            >
              {fullScreenMode ? (
                <Minimize className="w-4 h-4 text-gray-600" />
              ) : (
                <Maximize className="w-4 h-4 text-gray-600" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center space-x-2 mb-2">
            <Target className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-gray-600">Active Deals</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{deals.length}</p>
          <p className="text-xs text-success">↑ 12% this month</p>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center space-x-2 mb-2">
            <Zap className="w-5 h-5 text-yellow-600" />
            <span className="text-sm font-medium text-gray-600">Quick Decisions</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{quickDecisions.length}</p>
          <p className="text-xs text-primary">Today</p>
        </div>
      </div>

      {/* Pending Decisions */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-4 border-b">
          <h3 className="font-semibold text-gray-900">Pending Decisions</h3>
          <p className="text-sm text-gray-600">Swipe for quick actions</p>
        </div>
        
        <div className="divide-y">
          {deals.slice(0, 3).map((deal, index) => (
            <MobileDealCard
              key={deal.id}
              deal={deal}
              onQuickDecision={handleQuickDecision}
              onToggleFavorite={toggleFavorite}
              isFavorite={favorites.has(deal.id)}
              isSecure={secureMode}
            />
          ))}
        </div>
      </div>

      {/* Offline Queue Status */}
      {offlineQueue.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-800">
              {offlineQueue.length} decisions queued for sync
            </span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className={`min-h-screen bg-gray-50 ${fullScreenMode ? 'fixed inset-0 z-50' : ''}`}>
      {/* Mobile Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="flex items-center justify-between p-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Decision Hub</h1>
            <p className="text-sm text-gray-600">
              {connectionStatus === 'offline' ? 'Offline Mode' : 'Live Updates'}
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            {voiceRecording ? (
              <button
                onClick={stopVoiceRecording}
                className="p-2 bg-red-500 text-white rounded-full"
              >
                <PauseCircle className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={startVoiceRecording}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <Mic className="w-4 h-4" />
              </button>
            )}
            
            <button className="p-2 text-gray-400 hover:text-gray-600 relative">
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  {notifications.length}
                </span>
              )}
            </button>
            
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex border-t bg-gray-50">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
            { id: 'decisions', label: 'Decisions', icon: CheckCircle },
            { id: 'favorites', label: 'Favorites', icon: Star },
            { id: 'offline', label: 'Offline', icon: Download }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2 px-3 text-xs font-medium flex items-center justify-center space-x-1 ${
                activeTab === tab.id 
                  ? 'text-primary border-b-2 border-blue-600 bg-white' 
                  : 'text-gray-600'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {activeTab === 'dashboard' && renderDashboard()}
        
        {activeTab === 'decisions' && (
          <DecisionsList
            decisions={quickDecisions}
            onDecisionUpdate={onDealUpdate}
          />
        )}
        
        {activeTab === 'favorites' && (
          <FavoritesList
            deals={deals.filter(deal => favorites.has(deal.id))}
            onQuickDecision={handleQuickDecision}
          />
        )}
        
        {activeTab === 'offline' && (
          <OfflineManager
            queue={offlineQueue}
            onSync={() => {/* Sync logic */}}
            cachedData={localStorage.getItem('cached_deals')}
          />
        )}
      </div>

      {/* Voice Recording Indicator */}
      {voiceRecording && (
        <div className="fixed bottom-4 right-4 bg-red-500 text-white rounded-full p-3 shadow-lg animate-pulse">
          <Mic className="w-6 h-6" />
        </div>
      )}
    </div>
  );
};

// Swipeable Deal Card Component
const MobileDealCard = ({ 
  deal, 
  onQuickDecision, 
  onToggleFavorite, 
  isFavorite, 
  isSecure 
}) => {
  const [showActions, setShowActions] = useState(false);
  
  // Placeholder swipe handlers (react-swipeable not available)
  const swipeHandlers = {
    onTouchStart: () => {},
    onTouchEnd: () => {},
    onMouseDown: () => {},
    onMouseUp: () => {}
  };

  const quickActions = [
    { id: 'approve', label: '✓', color: 'bg-green-500', action: () => onQuickDecision(deal.id, 'approve') },
    { id: 'reject', label: '✗', color: 'bg-red-500', action: () => onQuickDecision(deal.id, 'reject') },
    { id: 'hold', label: '⏸', color: 'bg-yellow-500', action: () => onQuickDecision(deal.id, 'hold') },
    { id: 'info', label: '?', color: 'bg-blue-500', action: () => onQuickDecision(deal.id, 'request_info') }
  ];

  return (
    <div {...swipeHandlers} className="relative overflow-hidden">
      <div className={`p-4 transition-transform duration-200 ${showActions ? '-translate-x-32' : ''}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-gray-900 truncate">
              {isSecure ? '●●●●●●●●' : deal.name}
            </h4>
            <p className="text-sm text-gray-600 truncate">
              {isSecure ? '●●●●●●●●' : deal.target_company}
            </p>
          </div>
          
          <button
            onClick={() => onToggleFavorite(deal.id)}
            className="p-1"
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'text-yellow-500 fill-current' : 'text-gray-400'}`} />
          </button>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="text-sm">
            <span className="font-semibold text-gray-900">
              {deal.deal_size_usd ? formatCurrency(deal.deal_size_usd) : 'TBD'}
            </span>
            {deal.expected_irr && (
              <span className="text-gray-600 ml-2">
                IRR: {deal.expected_irr}%
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {deal.risk_level && (
              <AlertTriangle className={`w-4 h-4 ${
                deal.risk_level === 'high' ? 'text-red-500' : 
                deal.risk_level === 'medium' ? 'text-yellow-500' : 'text-green-500'
              }`} />
            )}
          </div>
        </div>
      </div>
      
      {/* Quick Action Buttons */}
      <div className="absolute right-0 top-0 h-full flex items-center space-x-1 px-2">
        {quickActions.map(action => (
          <button
            key={action.id}
            onClick={action.action}
            className={`${action.color} text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold`}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
};

// Additional Components
const DecisionsList = ({ decisions, onDecisionUpdate }) => (
  <div className="space-y-3">
    {decisions.map(decision => (
      <div key={decision.id} className="bg-white rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="font-medium text-gray-900">Deal {decision.dealId}</span>
          <span className={`px-2 py-1 rounded-full text-xs ${getDecisionColor(decision.decision)}`}>
            {decision.decision.replace('_', ' ').toUpperCase()}
          </span>
        </div>
        <div className="text-sm text-gray-600">
          <p>Confidence: {Math.round(decision.confidence * 100)}%</p>
          <p>Time: {decision.timestamp.toLocaleString()}</p>
        </div>
      </div>
    ))}
  </div>
);

const FavoritesList = ({ deals, onQuickDecision }) => (
  <div className="space-y-3">
    {deals.length === 0 ? (
      <div className="text-center py-8">
        <Star className="w-12 h-12 text-gray-400 mx-auto mb-2" />
        <p className="text-gray-600">No favorite deals yet</p>
      </div>
    ) : (
      deals.map(deal => (
        <MobileDealCard
          key={deal.id}
          deal={deal}
          onQuickDecision={onQuickDecision}
          onToggleFavorite={() => {}}
          isFavorite={true}
        />
      ))
    )}
  </div>
);

const OfflineManager = ({ queue, onSync, cachedData }) => (
  <div className="space-y-4">
    <div className="bg-white rounded-lg p-4 shadow-sm">
      <h3 className="font-semibold text-gray-900 mb-3">Sync Status</h3>
      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Queued Decisions</span>
          <span className="text-sm font-medium">{queue.length}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Cached Deals</span>
          <span className="text-sm font-medium">
            {cachedData ? JSON.parse(cachedData).length : 0}
          </span>
        </div>
      </div>
      
      <button
        onClick={onSync}
        disabled={queue.length === 0}
        className="w-full mt-4 bg-blue-500 text-white py-2 px-4 rounded-lg disabled:bg-gray-300"
      >
        Sync When Online
      </button>
    </div>
  </div>
);

// Helper function (moved outside component to avoid re-creation)
const formatCurrency = (value) => {
  if (!value) return 'N/A';
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
};

const getDecisionColor = (decision) => {
  const colors = {
    approve: 'bg-green-500 text-white',
    reject: 'bg-red-500 text-white',
    hold: 'bg-yellow-500 text-white',
    request_info: 'bg-blue-500 text-white'
  };
  return colors[decision] || 'bg-gray-500 text-white';
};

export default MobileDecisionHub;