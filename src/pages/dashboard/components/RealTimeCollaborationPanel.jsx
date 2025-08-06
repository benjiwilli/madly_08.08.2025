import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Users, 
  Video,
  MessageSquare,
  Bell,
  BellOff,
  UserPlus,
  Settings,
  Eye,
  Edit3,
  Activity,
  Clock,
  CheckCircle,
  AlertCircle,
  User,
  Circle,
  Search,
  MoreHorizontal
} from 'lucide-react';
import Button from '../../../components/ui/Button';
import { useUserPrefs } from '../../../contexts/UserPrefsContext';
import { useToast } from '../../../components/ui/Toast';

/**
 * Real-time Collaboration Panel Component
 * Provides live team coordination and activity tracking
 */
const RealTimeCollaborationPanel = ({ 
  teamMembers = [],
  currentUser = {},
  showNotifications = true,
  onMemberAction,
  onVideoCall,
  onMessageSend,
  className = ''
}) => {
  const { trackEvent } = useUserPrefs();
  const { success, warning } = useToast();
  
  // Component state
  const [activeTab, setActiveTab] = useState('team');
  const [notifications, setNotifications] = useState([]);
  const [showMemberActions, setShowMemberActions] = useState({});
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mutedNotifications, setMutedNotifications] = useState(false);

  // Sample real-time activities
  const [realtimeActivities] = useState([
    {
      id: 'act-1',
      userId: 'user-1',
      userName: 'Sarah Johnson',
      action: 'edited',
      target: 'Deal Valuation Model',
      timestamp: new Date(Date.now() - 2 * 60 * 1000),
      type: 'edit',
      priority: 'normal'
    },
    {
      id: 'act-2',
      userId: 'user-2',
      userName: 'Michael Chen',
      action: 'commented on',
      target: 'Due Diligence Report',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      type: 'comment',
      priority: 'high'
    },
    {
      id: 'act-3',
      userId: 'user-3',
      userName: 'Emma Thompson',
      action: 'shared',
      target: 'Portfolio Analysis',
      timestamp: new Date(Date.now() - 8 * 60 * 1000),
      type: 'share',
      priority: 'normal'
    },
    {
      id: 'act-4',
      userId: 'user-1',
      userName: 'Sarah Johnson',
      action: 'completed',
      target: 'Risk Assessment',
      timestamp: new Date(Date.now() - 12 * 60 * 1000),
      type: 'complete',
      priority: 'low'
    }
  ]);

  // Enhanced team members with real-time status
  const enhancedTeamMembers = useMemo(() => {
    const baseMembers = teamMembers.length > 0 ? teamMembers : [
      {
        id: 'user-1',
        name: 'Sarah Johnson',
        role: 'Senior Partner',
        avatar: '/avatars/sarah.jpg',
        status: 'online',
        activity: 'Reviewing deal models',
        lastSeen: new Date(),
        permissions: ['edit', 'share', 'admin']
      },
      {
        id: 'user-2',
        name: 'Michael Chen',
        role: 'Investment Analyst',
        avatar: '/avatars/michael.jpg',
        status: 'busy',
        activity: 'In due diligence call',
        lastSeen: new Date(Date.now() - 5 * 60 * 1000),
        permissions: ['edit', 'share']
      },
      {
        id: 'user-3',
        name: 'Emma Thompson',
        role: 'Portfolio Manager',
        avatar: '/avatars/emma.jpg',
        status: 'away',
        activity: 'Lunch break',
        lastSeen: new Date(Date.now() - 30 * 60 * 1000),
        permissions: ['edit', 'view']
      },
      {
        id: 'user-4',
        name: 'David Rodriguez',
        role: 'Legal Counsel',
        avatar: '/avatars/david.jpg',
        status: 'offline',
        activity: '',
        lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000),
        permissions: ['view', 'comment']
      }
    ];

    return baseMembers.map(member => ({
      ...member,
      recentActivity: realtimeActivities.filter(act => act.userId === member.id).slice(0, 3)
    }));
  }, [teamMembers, realtimeActivities]);

  // Filter members based on status and search
  const filteredMembers = useMemo(() => {
    let filtered = enhancedTeamMembers;
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(member => member.status === filterStatus);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(member => 
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.role.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return filtered;
  }, [enhancedTeamMembers, filterStatus, searchQuery]);

  // Helper function to get time ago
  const getTimeAgo = useCallback((timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return timestamp.toLocaleDateString();
  }, []);

  // Generate notifications from activities
  useEffect(() => {
    const newNotifications = realtimeActivities.slice(0, 3).map(activity => ({
      id: `notif-${activity.id}`,
      title: `${activity.userName} ${activity.action} ${activity.target}`,
      message: `${getTimeAgo(activity.timestamp)}`,
      type: activity.type,
      priority: activity.priority,
      timestamp: activity.timestamp,
      read: false
    }));
    
    setNotifications(newNotifications);
  }, [realtimeActivities, getTimeAgo]);

  // Get status color
  const getStatusColor = useCallback((status) => {
    switch (status) {
      case 'online': return 'bg-success/50';
      case 'busy': return 'bg-destructive/50';
      case 'away': return 'bg-warning/50';
      default: return 'bg-gray-400';
    }
  }, []);

  // Get activity icon
  const getActivityIcon = useCallback((type) => {
    switch (type) {
      case 'edit': return <Edit3 className="w-3 h-3" />;
      case 'comment': return <MessageSquare className="w-3 h-3" />;
      case 'share': return <Users className="w-3 h-3" />;
      case 'complete': return <CheckCircle className="w-3 h-3" />;
      default: return <Activity className="w-3 h-3" />;
    }
  }, []);

  // Handle member actions
  const handleMemberAction = useCallback((action, member) => {
    switch (action) {
      case 'message':
        success(`Opening chat with ${member.name}`);
        break;
      case 'video':
        if (onVideoCall) {
          onVideoCall(member);
        } else {
          success(`Starting video call with ${member.name}`);
        }
        break;
      case 'view-activity':
        success(`Viewing ${member.name}'s activity`);
        break;
      case 'share-screen':
        success(`Starting screen share with ${member.name}`);
        break;
      default:
        break;
    }
    
    setShowMemberActions({});
    trackEvent?.('collaboration_member_action', { 
      action, 
      targetUserId: member.id,
      targetUserRole: member.role 
    });
    
    if (onMemberAction) {
      onMemberAction(action, member);
    }
  }, [success, onVideoCall, onMemberAction, trackEvent]);

  // Toggle notification muting
  const toggleNotifications = useCallback(() => {
    setMutedNotifications(prev => !prev);
    const newState = !mutedNotifications;
    
    if (newState) {
      warning('Notifications muted');
    } else {
      success('Notifications enabled');
    }
    
    trackEvent?.('collaboration_notifications_toggle', { muted: newState });
  }, [mutedNotifications, success, warning, trackEvent]);

  // Mark notification as read
  const markNotificationRead = useCallback((notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
    trackEvent?.('collaboration_notification_read', { notificationId });
  }, [trackEvent]);

  // Start team meeting
  const startTeamMeeting = useCallback(() => {
    success('Starting team meeting...');
    trackEvent?.('collaboration_team_meeting_start', { 
      participantCount: filteredMembers.length 
    });
  }, [success, filteredMembers.length, trackEvent]);

  // Invite team member
  const inviteTeamMember = useCallback(() => {
    success('Opening team invitation dialog...');
    trackEvent?.('collaboration_invite_member');
  }, [success, trackEvent]);

  return (
    <div className={`real-time-collaboration-panel bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 ${className}`}>
      {/* Panel Header */}
      <div className="flex items-center justify-between p-4 border-b border-border dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground dark:text-white">
            Team Collaboration
          </h3>
          <span className="px-2 py-1 text-xs bg-success/10 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full">
            {enhancedTeamMembers.filter(m => m.status === 'online').length} online
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={toggleNotifications}>
            {mutedNotifications ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
          </Button>
          <Button variant="ghost" size="sm" onClick={inviteTeamMember}>
            <UserPlus className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-border dark:border-gray-700">
        <button
          onClick={() => setActiveTab('team')}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'team'
              ? 'text-primary border-b-2 border-blue-600'
              : 'text-muted-foreground dark:text-gray-400 hover:text-foreground dark:hover:text-white'
          }`}
        >
          Team ({filteredMembers.length})
        </button>
        <button
          onClick={() => setActiveTab('activity')}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'activity'
              ? 'text-primary border-b-2 border-blue-600'
              : 'text-muted-foreground dark:text-gray-400 hover:text-foreground dark:hover:text-white'
          }`}
        >
          Activity ({realtimeActivities.length})
        </button>
        {showNotifications && (
          <button
            onClick={() => setActiveTab('notifications')}
            className={`px-4 py-2 text-sm font-medium transition-colors relative ${
              activeTab === 'notifications'
                ? 'text-primary border-b-2 border-blue-600'
                : 'text-muted-foreground dark:text-gray-400 hover:text-foreground dark:hover:text-white'
            }`}
          >
            Notifications
            {notifications.filter(n => !n.read).length > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-destructive/50 rounded-full" />
            )}
          </button>
        )}
      </div>

      {/* Tab Content */}
      <div className="p-4">
        {/* Team Tab */}
        {activeTab === 'team' && (
          <div>
            {/* Team Controls */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search team members..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-border dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-foreground dark:text-white placeholder-gray-400"
                />
              </div>
              
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 text-sm border border-border dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-foreground dark:text-white"
              >
                <option value="all">All Status</option>
                <option value="online">Online</option>
                <option value="busy">Busy</option>
                <option value="away">Away</option>
                <option value="offline">Offline</option>
              </select>
              
              <Button variant="primary" size="sm" onClick={startTeamMeeting}>
                <Video className="w-4 h-4 mr-2" />
                Start Meeting
              </Button>
            </div>

            {/* Team Members List */}
            <div className="space-y-3">
              {filteredMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 bg-muted/50 dark:bg-gray-700/50 rounded-lg hover:bg-muted dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 ${getStatusColor(member.status)} rounded-full border-2 border-white dark:border-gray-800`} />
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground dark:text-white">
                          {member.name}
                        </span>
                        {member.id === currentUser.id && (
                          <span className="px-2 py-0.5 text-xs bg-primary/10 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground dark:text-gray-400">
                        {member.role}
                      </div>
                      {member.activity && (
                        <div className="text-xs text-muted-foreground dark:text-muted-foreground">
                          {member.activity}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    {member.status === 'online' && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMemberAction('message', member)}
                        >
                          <MessageSquare className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMemberAction('video', member)}
                        >
                          <Video className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    
                    <div className="relative">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowMemberActions(prev => ({
                          ...prev,
                          [member.id]: !prev[member.id]
                        }))}
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                      
                      {showMemberActions[member.id] && (
                        <div className="absolute right-0 top-full mt-1 z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-border dark:border-gray-700 min-w-[160px]">
                          <div className="py-1">
                            <button
                              onClick={() => handleMemberAction('view-activity', member)}
                              className="w-full px-3 py-2 text-left text-sm text-foreground dark:text-gray-300 hover:bg-muted dark:hover:bg-gray-700 flex items-center gap-2"
                            >
                              <Eye className="w-4 h-4" />
                              View Activity
                            </button>
                            <button
                              onClick={() => handleMemberAction('share-screen', member)}
                              className="w-full px-3 py-2 text-left text-sm text-foreground dark:text-gray-300 hover:bg-muted dark:hover:bg-gray-700 flex items-center gap-2"
                            >
                              <Users className="w-4 h-4" />
                              Share Screen
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && (
          <div>
            <div className="mb-4">
              <h4 className="text-sm font-medium text-foreground dark:text-white mb-2">
                Recent Team Activity
              </h4>
            </div>
            
            <div className="space-y-3">
              {realtimeActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-3 bg-muted/50 dark:bg-gray-700/50 rounded-lg"
                >
                  <div className={`p-1.5 rounded-full bg-primary/10 dark:bg-blue-900 text-primary dark:text-blue-400`}>
                    {getActivityIcon(activity.type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="text-sm text-foreground dark:text-white">
                      <span className="font-medium">{activity.userName}</span>
                      {' '}
                      <span className="text-muted-foreground dark:text-gray-400">
                        {activity.action}
                      </span>
                      {' '}
                      <span className="font-medium">{activity.target}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-muted-foreground dark:text-muted-foreground">
                        {getTimeAgo(activity.timestamp)}
                      </span>
                      {activity.priority === 'high' && (
                        <span className="px-1.5 py-0.5 text-xs bg-destructive/10 text-red-800 dark:bg-red-900 dark:text-red-200 rounded">
                          High Priority
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && showNotifications && (
          <div>
            <div className="mb-4">
              <h4 className="text-sm font-medium text-foreground dark:text-white mb-2">
                Real-time Notifications
              </h4>
            </div>
            
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                    notification.read 
                      ? 'bg-muted/50 dark:bg-gray-700/50' 
                      : 'bg-primary/5 dark:bg-blue-900/20 border border-primary/20 dark:border-blue-800'
                  }`}
                  onClick={() => markNotificationRead(notification.id)}
                >
                  <div className={`p-1.5 rounded-full ${
                    notification.priority === 'high' 
                      ? 'bg-destructive/10 dark:bg-red-900 text-destructive dark:text-red-400'
                      : 'bg-primary/10 dark:bg-blue-900 text-primary dark:text-blue-400'
                  }`}>
                    {notification.priority === 'high' ? (
                      <AlertCircle className="w-3 h-3" />
                    ) : (
                      <Circle className="w-3 h-3" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="text-sm font-medium text-foreground dark:text-white">
                      {notification.title}
                    </div>
                    <div className="text-xs text-muted-foreground dark:text-muted-foreground mt-1">
                      {notification.message}
                    </div>
                  </div>
                  
                  {!notification.read && (
                    <div className="w-2 h-2 bg-primary/50 rounded-full" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RealTimeCollaborationPanel;
