/**
 * CRM & Contact Management Hub
 * Comprehensive relationship management, deal team collaboration, and pipeline tracking
 */

import React, { useState } from 'react';
import PageScaffold from '../../components/layout/PageScaffold';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { 
  Users, 
  Search, 
  Plus,
  Download,
  RefreshCw,
  Activity,
  Mail,
  Calendar,
  TrendingUp,
  MessageSquare,
  Clock,
  Target,
  BarChart3,
  Eye,
  Edit,
  UserPlus,
  DollarSign
} from 'lucide-react';

// Import components
import ContactDatabase from './components/ContactDatabase';
import DealTeamCollaboration from './components/DealTeamCollaboration';
import PipelineManagement from './components/PipelineManagement';
import MeetingNotes from './components/MeetingNotes';
import EmailIntegration from './components/EmailIntegration';
import RelationshipInsights from './components/RelationshipInsights';

const CONTACT_TYPES = [
  'LP Investor', 'Management Team', 'Board Member', 'Advisor', 
  'Service Provider', 'Investment Banker', 'Legal Counsel', 'Auditor'
];

const PRIORITY_LEVELS = {
  HIGH: { color: 'text-destructive', bg: 'bg-destructive/5', label: 'High Priority' },
  MEDIUM: { color: 'text-warning', bg: 'bg-orange-50', label: 'Medium Priority' },
  LOW: { color: 'text-success', bg: 'bg-success/5', label: 'Low Priority' }
};

export default function CRMContactManagement() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedContactType, setSelectedContactType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  // Sample CRM data - in production this would come from APIs
  const [crmData] = useState({
    overview: {
      totalContacts: 2847,
      activeDeals: 156,
      thisMonthMeetings: 89,
      followUpsDue: 23,
      pipelineValue: 1250000000,
      conversionRate: 0.18,
      avgDealSize: 45000000,
      relationshipScore: 8.4
    },
    recentContacts: [
      {
        id: 1,
        name: 'Sarah Chen',
        title: 'Managing Director',
        company: 'Healthcare Growth Partners',
        type: 'LP Investor',
        lastContact: '2024-08-01',
        relationshipStage: 'Active Discussion',
        priority: 'HIGH',
        dealPotential: 75000000,
        email: 'sarah.chen@hgp.com',
        phone: '+1 (555) 123-4567',
        location: 'New York, NY',
        notes: 'Interested in healthcare tech deals, prefers Series B+ investments'
      },
      {
        id: 2,
        name: 'Michael Rodriguez',
        title: 'Chief Executive Officer',
        company: 'TechFlow Solutions',
        type: 'Management Team',
        lastContact: '2024-07-30',
        relationshipStage: 'Due Diligence',
        priority: 'HIGH',
        dealPotential: 125000000,
        email: 'mrodriguez@techflow.com',
        phone: '+1 (555) 987-6543',
        location: 'Austin, TX',
        notes: 'Potential acquisition target, strong SaaS metrics'
      },
      {
        id: 3,
        name: 'Jennifer Walsh',
        title: 'Investment Committee Member',
        company: 'Pension Fund Associates',
        type: 'LP Investor',
        lastContact: '2024-07-28',
        relationshipStage: 'First Meeting',
        priority: 'MEDIUM',
        dealPotential: 50000000,
        email: 'j.walsh@pfa.org',
        phone: '+1 (555) 456-7890',
        location: 'Chicago, IL',
        notes: 'New LP prospect, focusing on ESG investments'
      }
    ],
    upcomingMeetings: [
      {
        id: 1,
        title: 'Q3 Performance Review',
        contact: 'Sarah Chen',
        company: 'Healthcare Growth Partners',
        date: '2024-08-05',
        time: '14:00',
        type: 'Virtual',
        agenda: 'Portfolio performance, new deal pipeline discussion'
      },
      {
        id: 2,
        title: 'Management Presentation',
        contact: 'Michael Rodriguez',
        company: 'TechFlow Solutions',
        date: '2024-08-06',
        time: '10:00',
        type: 'In-Person',
        agenda: 'Due diligence presentation, financial review'
      }
    ],
    recentActivity: [
      {
        id: 1,
        type: 'email',
        description: 'Sent quarterly update to Sarah Chen',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        contact: 'Sarah Chen'
      },
      {
        id: 2,
        type: 'meeting',
        description: 'Completed due diligence call with TechFlow team',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        contact: 'Michael Rodriguez'
      },
      {
        id: 3,
        type: 'note',
        description: 'Added follow-up notes from LP meeting',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
        contact: 'Jennifer Walsh'
      }
    ]
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API refresh
    setTimeout(() => {
      setLastUpdated(new Date());
      setRefreshing(false);
    }, 1500);
  };

  const handleExport = (format) => {
    console.log(`Exporting CRM data in ${format} format`);
    // Implement export functionality
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'email':
        return <Mail className="w-4 h-4 text-primary" />;
      case 'meeting':
        return <Calendar className="w-4 h-4 text-success" />;
      case 'note':
        return <MessageSquare className="w-4 h-4 text-primary" />;
      default:
        return <Activity className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const tabs = [
    { id: 'overview', label: 'CRM Overview', icon: BarChart3 },
    { id: 'contacts', label: 'Contact Database', icon: Users },
    { id: 'pipeline', label: 'Pipeline Management', icon: Target },
    { id: 'collaboration', label: 'Team Collaboration', icon: MessageSquare },
    { id: 'meetings', label: 'Meeting Notes', icon: Calendar },
    { id: 'email', label: 'Email Integration', icon: Mail },
    { id: 'insights', label: 'Relationship Insights', icon: TrendingUp }
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key CRM Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Contacts</p>
                <p className="text-2xl font-bold text-foreground">
                  {crmData.overview.totalContacts.toLocaleString()}
                </p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <UserPlus className="h-4 w-4 text-success mr-1" />
              <span className="text-success">+47 this month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Deals</p>
                <p className="text-2xl font-bold text-foreground">
                  {crmData.overview.activeDeals}
                </p>
              </div>
              <Target className="h-8 w-8 text-success" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-success mr-1" />
              <span className="text-success">+12% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pipeline Value</p>
                <p className="text-2xl font-bold text-foreground">
                  ${(crmData.overview.pipelineValue / 1000000000).toFixed(1)}B
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-success mr-1" />
              <span className="text-success">Strong pipeline</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Follow-ups Due</p>
                <p className="text-2xl font-bold text-foreground">
                  {crmData.overview.followUpsDue}
                </p>
              </div>
              <Clock className="h-8 w-8 text-warning" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <Clock className="h-4 w-4 text-warning mr-1" />
              <span className="text-warning">Needs attention</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col">
              <UserPlus className="h-6 w-6 mb-2" />
              Add New Contact
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Calendar className="h-6 w-6 mb-2" />
              Schedule Meeting
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Mail className="h-6 w-6 mb-2" />
              Send Email Campaign
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Download className="h-6 w-6 mb-2" />
              Export Reports
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Contacts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Recent Contacts
            </div>
            <Button variant="outline" size="sm" onClick={() => setActiveTab('contacts')}>
              View All Contacts
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {crmData.recentContacts.map((contact) => (
              <div key={contact.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">{contact.name}</h4>
                    <p className="text-sm text-muted-foreground">{contact.title} at {contact.company}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {contact.type}
                      </Badge>
                      <Badge className={PRIORITY_LEVELS[contact.priority].bg}>
                        <span className={PRIORITY_LEVELS[contact.priority].color}>
                          {PRIORITY_LEVELS[contact.priority].label}
                        </span>
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-foreground">
                    ${(contact.dealPotential / 1000000).toFixed(0)}M potential
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Last contact: {new Date(contact.lastContact).toLocaleDateString()}
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Mail className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Upcoming Meetings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {crmData.upcomingMeetings.map((meeting) => (
                <div key={meeting.id} className="flex items-start space-x-3 p-3 border border-border rounded-lg">
                  <Calendar className="w-5 h-5 text-primary mt-1" />
                  <div className="flex-1">
                    <h4 className="font-medium text-foreground">{meeting.title}</h4>
                    <p className="text-sm text-muted-foreground">{meeting.contact} - {meeting.company}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <span>{new Date(meeting.date).toLocaleDateString()}</span>
                      <span>{meeting.time}</span>
                      <Badge variant="outline" className="text-xs">
                        {meeting.type}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {crmData.recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-3 border border-border rounded-lg">
                  {getActivityIcon(activity.type)}
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{activity.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">
                        {activity.timestamp.toLocaleTimeString()}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {activity.contact}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'contacts':
        return <ContactDatabase contactType={selectedContactType} searchQuery={searchQuery} />;
      case 'pipeline':
        return <PipelineManagement />;
      case 'collaboration':
        return <DealTeamCollaboration />;
      case 'meetings':
        return <MeetingNotes />;
      case 'email':
        return <EmailIntegration />;
      case 'insights':
        return <RelationshipInsights />;
      default:
        return renderOverview();
    }
  };

  return (
    <PageScaffold>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">CRM & Contact Management</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Comprehensive relationship management, deal team collaboration, and pipeline tracking
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex space-x-3">
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
            <Button
              variant="outline"
              onClick={() => handleExport('csv')}
            >
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
            <Button variant="primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Contact
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-foreground mb-1">
                  Contact Type
                </label>
                <select
                  value={selectedContactType}
                  onChange={(e) => setSelectedContactType(e.target.value)}
                  className="w-full border-border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="All">All Contact Types</option>
                  {CONTACT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-foreground mb-1">
                  Search Contacts
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, company, or title..."
                    className="w-full pl-10 border-border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="flex items-end">
                <div className="text-sm text-muted-foreground">
                  Last updated: {lastUpdated.toLocaleTimeString()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation Tabs */}
        <div className="border-b border-border">
          <nav className="-mb-px flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        {renderContent()}
      </div>
    </PageScaffold>
  );
}
