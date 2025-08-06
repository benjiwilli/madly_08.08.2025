/**
 * Meeting Notes Component
 * Manages meeting notes, recordings, action items, and follow-ups
 */

import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Users,
  FileText,
  Mic,
  Play,
  Download,
  Search,
  Filter,
  CheckSquare,
  AlertTriangle,
  Star,
  MessageSquare,
  Share2,
  Archive,
  MoreHorizontal,
  Video,
  User,
  Tag,
  Plus,
  Eye,
  Edit
} from 'lucide-react';

import { Card, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

const MeetingNotes = () => {
  const [activeView, setActiveView] = useState('recent');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // Sample meeting notes data
  const [meetingData] = useState({
    meetings: [
      {
        id: 1,
        title: 'HealthTech DD Management Presentation',
        dealName: 'HealthTech Acquisition',
        company: 'MedFlow Systems',
        date: '2024-08-05',
        time: '14:00',
        duration: 120,
        type: 'Management Presentation',
        attendees: [
          { name: 'Sarah Chen', role: 'Deal Lead', internal: true },
          { name: 'Michael Rodriguez', role: 'Financial Analyst', internal: true },
          { name: 'Dr. Lisa Park', role: 'CEO', internal: false },
          { name: 'James Wilson', role: 'CFO', internal: false }
        ],
        status: 'completed',
        hasRecording: true,
        hasTranscript: true,
        priority: 'high',
        tags: ['Due Diligence', 'Management', 'Strategy'],
        notes: `
# Management Presentation - MedFlow Systems

## Key Discussion Points

### Business Overview
- Strong revenue growth: 40% YoY for past 3 years
- Market leadership in clinical workflow automation
- 150+ healthcare facilities as customers
- Recurring revenue model: 85% of total revenue

### Technology Platform
- Cloud-native architecture built on AWS
- HIPAA compliant infrastructure
- AI-powered workflow optimization
- Mobile-first design for clinical staff

### Financial Performance
- ARR: $45M (up from $32M last year)
- Gross margin: 78%
- EBITDA margin: 22%
- Customer retention: 95%

### Growth Strategy
- Geographic expansion: Target EU market
- Product expansion: Telehealth integration
- Strategic partnerships: EHR vendors

## Action Items
- [ ] Request detailed customer churn analysis
- [ ] Schedule technical deep dive session
- [ ] Review competitive landscape analysis
- [x] Obtain audited financials for 2023
- [ ] Assess regulatory compliance status

## Key Risks Identified
- Heavy dependence on key customers (top 5 = 40% revenue)
- Regulatory changes in healthcare IT
- Competition from larger players (Epic, Cerner)

## Next Steps
- Technical DD session scheduled for Aug 8
- Legal review of customer contracts
- Market analysis validation
        `,
        actionItems: [
          {
            id: 1,
            task: 'Request detailed customer churn analysis',
            assignee: 'Michael Rodriguez',
            dueDate: '2024-08-08',
            status: 'pending',
            priority: 'high'
          },
          {
            id: 2,
            task: 'Schedule technical deep dive session',
            assignee: 'Sarah Chen',
            dueDate: '2024-08-07',
            status: 'completed',
            priority: 'high'
          },
          {
            id: 3,
            task: 'Review competitive landscape analysis',
            assignee: 'Amanda Foster',
            dueDate: '2024-08-10',
            status: 'pending',
            priority: 'medium'
          }
        ],
        followUps: [
          {
            id: 1,
            type: 'meeting',
            description: 'Technical deep dive session',
            date: '2024-08-08',
            status: 'scheduled'
          },
          {
            id: 2,
            type: 'document',
            description: 'Customer contract review',
            date: '2024-08-09',
            status: 'pending'
          }
        ]
      },
      {
        id: 2,
        title: 'SaaS Platform Investment Committee',
        dealName: 'SaaS Platform Investment',
        company: 'CloudOps Pro',
        date: '2024-08-03',
        time: '10:00',
        duration: 90,
        type: 'Investment Committee',
        attendees: [
          { name: 'David Kim', role: 'Deal Lead', internal: true },
          { name: 'Amanda Foster', role: 'Investment Analyst', internal: true },
          { name: 'Jennifer Walsh', role: 'Partner', internal: true },
          { name: 'Robert Chen', role: 'Managing Director', internal: true }
        ],
        status: 'completed',
        hasRecording: true,
        hasTranscript: false,
        priority: 'high',
        tags: ['Investment Committee', 'SaaS', 'Decision'],
        notes: `
# Investment Committee Meeting - CloudOps Pro

## Investment Thesis
- B2B SaaS platform for DevOps automation
- $85M investment for 60% equity stake
- Strong market position in growing segment

## Key Metrics Reviewed
- ARR: $28M with 45% growth rate
- NRR: 115% (strong expansion revenue)
- CAC payback: 14 months
- LTV/CAC ratio: 4.2x

## Committee Decision
**APPROVED** - Move forward with term sheet

## Conditions for Investment
- Technical audit by external firm
- Customer reference calls (top 10 customers)
- Management team assessments
- Legal DD completion

## Risk Mitigation
- Escrow 15% of purchase price
- Management retention agreements
- Board seat requirements
        `,
        actionItems: [
          {
            id: 4,
            task: 'Prepare term sheet',
            assignee: 'Jennifer Walsh',
            dueDate: '2024-08-06',
            status: 'completed',
            priority: 'high'
          },
          {
            id: 5,
            task: 'Schedule technical audit',
            assignee: 'David Kim',
            dueDate: '2024-08-08',
            status: 'in_progress',
            priority: 'high'
          }
        ],
        followUps: [
          {
            id: 3,
            type: 'document',
            description: 'Term sheet delivery',
            date: '2024-08-06',
            status: 'completed'
          }
        ]
      },
      {
        id: 3,
        title: 'Weekly Deal Review',
        dealName: 'Portfolio Review',
        company: 'Multiple',
        date: '2024-08-02',
        time: '09:00',
        duration: 60,
        type: 'Team Meeting',
        attendees: [
          { name: 'Sarah Chen', role: 'Deal Lead', internal: true },
          { name: 'David Kim', role: 'Deal Lead', internal: true },
          { name: 'Jennifer Walsh', role: 'Partner', internal: true },
          { name: 'Michael Rodriguez', role: 'Analyst', internal: true }
        ],
        status: 'completed',
        hasRecording: false,
        hasTranscript: false,
        priority: 'medium',
        tags: ['Team Meeting', 'Portfolio', 'Review'],
        notes: `
# Weekly Deal Review - August 2024

## Deal Pipeline Status

### Active Deals
1. **HealthTech Acquisition** - Due diligence phase
2. **SaaS Platform Investment** - Investment committee approved
3. **Manufacturing Buyout** - LOI signed
4. **Fintech Startup** - Initial review

### Key Updates
- HealthTech: Management presentation completed
- SaaS: IC approval received, moving to term sheet
- Manufacturing: Waiting for audited financials
- Fintech: Market analysis in progress

## Team Capacity
- Sarah: 85% (HealthTech + Manufacturing)
- David: 80% (SaaS + Fintech)
- Michael: 70% (Supporting all deals)
- Jennifer: 60% (IC and legal oversight)

## Issues to Address
- Need additional analyst support for Q3
- Due diligence timeline conflicts
- External consultant capacity
        `,
        actionItems: [
          {
            id: 6,
            task: 'Recruit additional analyst',
            assignee: 'Jennifer Walsh',
            dueDate: '2024-08-15',
            status: 'pending',
            priority: 'medium'
          }
        ],
        followUps: []
      }
    ],
    summary: {
      totalMeetings: 15,
      thisWeek: 3,
      pendingActionItems: 8,
      completedFollowUps: 12,
      avgMeetingDuration: 85
    }
  });

  const getStatusColor = (status) => {
    const colors = {
      completed: 'bg-success/10 text-green-800',
      scheduled: 'bg-primary/10 text-blue-800',
      pending: 'bg-orange-100 text-orange-800',
      cancelled: 'bg-destructive/10 text-red-800',
      in_progress: 'bg-primary/10 text-blue-800'
    };
    return colors[status] || 'bg-muted text-foreground';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'bg-destructive/10 text-red-800',
      medium: 'bg-orange-100 text-orange-800',
      low: 'bg-success/10 text-green-800'
    };
    return colors[priority] || 'bg-muted text-foreground';
  };

  const getMeetingTypeIcon = (type) => {
    switch (type) {
      case 'Management Presentation':
        return <Users className="w-4 h-4 text-primary" />;
      case 'Investment Committee':
        return <Star className="w-4 h-4 text-warning" />;
      case 'Team Meeting':
        return <MessageSquare className="w-4 h-4 text-success" />;
      case 'Client Call':
        return <Video className="w-4 h-4 text-primary" />;
      default:
        return <Calendar className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const filteredMeetings = meetingData.meetings.filter(meeting =>
    meeting.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    meeting.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    meeting.dealName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const toggleMeetingDetails = (meetingId) => {
    setSelectedMeeting(selectedMeeting === meetingId ? null : meetingId);
  };

  const countPendingActions = (meeting) => {
    return meeting.actionItems.filter(item => item.status === 'pending').length;
  };

  return (
    <div className="space-y-6">
      {/* Meeting Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Meetings</p>
                <p className="text-2xl font-bold text-foreground">
                  {meetingData.summary.totalMeetings}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold text-foreground">
                  {meetingData.summary.thisWeek}
                </p>
              </div>
              <Clock className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Actions</p>
                <p className="text-2xl font-bold text-foreground">
                  {meetingData.summary.pendingActionItems}
                </p>
              </div>
              <CheckSquare className="h-8 w-8 text-warning" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Follow-ups Done</p>
                <p className="text-2xl font-bold text-foreground">
                  {meetingData.summary.completedFollowUps}
                </p>
              </div>
              <CheckSquare className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Duration</p>
                <p className="text-2xl font-bold text-foreground">
                  {formatDuration(meetingData.summary.avgMeetingDuration)}
                </p>
              </div>
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search meetings, deals, or companies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-border rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="w-4 h-4 mr-1" />
                Filters
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-1" />
                Export
              </Button>
              <Button variant="primary" size="sm">
                <Plus className="w-4 h-4 mr-1" />
                New Meeting
              </Button>
            </div>
          </div>

          {/* View Switcher */}
          <div className="flex items-center space-x-2 mt-4">
            <Button
              variant={activeView === 'recent' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setActiveView('recent')}
            >
              Recent
            </Button>
            <Button
              variant={activeView === 'upcoming' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setActiveView('upcoming')}
            >
              Upcoming
            </Button>
            <Button
              variant={activeView === 'actions' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setActiveView('actions')}
            >
              Action Items
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Meeting List */}
      <div className="space-y-4">
        {filteredMeetings.map((meeting) => (
          <Card key={meeting.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-start space-x-3">
                    {getMeetingTypeIcon(meeting.type)}
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground mb-1">
                        {meeting.title}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-2">
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {new Date(meeting.date).toLocaleDateString()}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {meeting.time} ({formatDuration(meeting.duration)})
                        </span>
                        <span className="flex items-center">
                          <Users className="w-4 h-4 mr-1" />
                          {meeting.attendees.length} attendees
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 mb-3">
                        <Badge className={getStatusColor(meeting.status)}>
                          {meeting.status}
                        </Badge>
                        <Badge className={getPriorityColor(meeting.priority)}>
                          {meeting.priority}
                        </Badge>
                        <Badge variant="outline">{meeting.type}</Badge>
                        {meeting.hasRecording && (
                          <Badge variant="outline">
                            <Mic className="w-3 h-3 mr-1" />
                            Recording
                          </Badge>
                        )}
                        {meeting.hasTranscript && (
                          <Badge variant="outline">
                            <FileText className="w-3 h-3 mr-1" />
                            Transcript
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-sm">
                        <span><strong>Deal:</strong> {meeting.dealName}</span>
                        <span><strong>Company:</strong> {meeting.company}</span>
                        {countPendingActions(meeting) > 0 && (
                          <span className="flex items-center text-warning">
                            <AlertTriangle className="w-4 h-4 mr-1" />
                            {countPendingActions(meeting)} pending actions
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleMeetingDetails(meeting.id)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Share2 className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Meeting Details (Expandable) */}
              {selectedMeeting === meeting.id && (
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Attendees */}
                    <div>
                      <h4 className="font-medium text-foreground mb-3 flex items-center">
                        <Users className="w-4 h-4 mr-2" />
                        Attendees ({meeting.attendees.length})
                      </h4>
                      <div className="space-y-2">
                        {meeting.attendees.map((attendee, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
                              <User className="w-3 h-3 text-primary" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-foreground">
                                {attendee.name}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {attendee.role} {attendee.internal ? '(Internal)' : '(External)'}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Items */}
                    <div>
                      <h4 className="font-medium text-foreground mb-3 flex items-center">
                        <CheckSquare className="w-4 h-4 mr-2" />
                        Action Items ({meeting.actionItems.length})
                      </h4>
                      <div className="space-y-2">
                        {meeting.actionItems.map((item) => (
                          <div key={item.id} className="border border-border rounded p-2">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="text-sm font-medium text-foreground">
                                  {item.task}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {item.assignee} • Due: {new Date(item.dueDate).toLocaleDateString()}
                                </div>
                              </div>
                              <Badge className={getStatusColor(item.status)}>
                                {item.status}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Tags & Controls */}
                    <div>
                      <h4 className="font-medium text-foreground mb-3 flex items-center">
                        <Tag className="w-4 h-4 mr-2" />
                        Tags & Actions
                      </h4>
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-1">
                          {meeting.tags.map((tag, index) => (
                            <Badge key={index} variant="outline">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <div className="space-y-2">
                          {meeting.hasRecording && (
                            <Button variant="outline" size="sm" className="w-full justify-start">
                              <Play className="w-4 h-4 mr-2" />
                              Play Recording
                            </Button>
                          )}
                          {meeting.hasTranscript && (
                            <Button variant="outline" size="sm" className="w-full justify-start">
                              <FileText className="w-4 h-4 mr-2" />
                              View Transcript
                            </Button>
                          )}
                          <Button variant="outline" size="sm" className="w-full justify-start">
                            <Share2 className="w-4 h-4 mr-2" />
                            Share Notes
                          </Button>
                          <Button variant="outline" size="sm" className="w-full justify-start">
                            <Archive className="w-4 h-4 mr-2" />
                            Archive Meeting
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Meeting Notes */}
                  <div className="mt-6">
                    <h4 className="font-medium text-foreground mb-3 flex items-center">
                      <FileText className="w-4 h-4 mr-2" />
                      Meeting Notes
                    </h4>
                    <div className="bg-muted/50 rounded-lg p-4">
                      <pre className="whitespace-pre-wrap text-sm text-foreground font-mono">
                        {meeting.notes}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default MeetingNotes;
