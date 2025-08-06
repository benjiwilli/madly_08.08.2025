/**
 * Email Integration Component
 * Manages email campaigns, automation, templates, and communication tracking
 */

import React, { useState } from 'react';
import {
  Mail,
  Send,
  Inbox,
  FileText,
  TrendingUp,
  Calendar,
  Eye,
  BarChart3,
  Settings,
  Search,
  Filter,
  Download,
  Star,
  Archive,
  Reply,
  Forward,
  Link,
  Target,
  Zap,
  MessageSquare,
  Plus
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

const EmailIntegration = () => {
  const [activeView, setActiveView] = useState('campaigns');
  const [searchTerm, setSearchTerm] = useState('');

  // Sample email integration data
  const [emailData] = useState({
    campaigns: [
      {
        id: 1,
        name: 'HealthTech Acquisition Outreach',
        dealName: 'HealthTech Acquisition',
        type: 'Deal Outreach',
        status: 'active',
        created: '2024-08-01',
        lastSent: '2024-08-05',
        recipients: 47,
        emailsSent: 142,
        opens: 89,
        clicks: 23,
        replies: 8,
        openRate: 62.7,
        clickRate: 16.2,
        replyRate: 5.6,
        template: 'Due Diligence Request',
        tags: ['Due Diligence', 'Healthcare', 'Management'],
        nextSend: '2024-08-08',
        automation: true,
        priority: 'high'
      },
      {
        id: 2,
        name: 'SaaS Platform Follow-up',
        dealName: 'SaaS Platform Investment',
        type: 'Follow-up',
        status: 'completed',
        created: '2024-07-28',
        lastSent: '2024-08-03',
        recipients: 23,
        emailsSent: 46,
        opens: 41,
        clicks: 15,
        replies: 12,
        openRate: 89.1,
        clickRate: 32.6,
        replyRate: 26.1,
        template: 'Investment Follow-up',
        tags: ['Follow-up', 'SaaS', 'Decision'],
        nextSend: null,
        automation: false,
        priority: 'high'
      },
      {
        id: 3,
        name: 'Quarterly Portfolio Update',
        dealName: 'Portfolio Companies',
        type: 'Newsletter',
        status: 'draft',
        created: '2024-08-04',
        lastSent: null,
        recipients: 156,
        emailsSent: 0,
        opens: 0,
        clicks: 0,
        replies: 0,
        openRate: 0,
        clickRate: 0,
        replyRate: 0,
        template: 'Portfolio Newsletter',
        tags: ['Newsletter', 'Portfolio', 'Update'],
        nextSend: '2024-08-10',
        automation: true,
        priority: 'medium'
      }
    ],
    templates: [
      {
        id: 1,
        name: 'Due Diligence Request',
        category: 'Deal Process',
        usage: 47,
        lastUsed: '2024-08-05',
        subject: 'Due Diligence Materials Request - {{company_name}}',
        previewText: 'Thank you for your interest in partnering with us...',
        tags: ['Due Diligence', 'Request', 'Formal']
      },
      {
        id: 2,
        name: 'Investment Follow-up',
        category: 'Follow-up',
        usage: 23,
        lastUsed: '2024-08-03',
        subject: 'Following up on our {{meeting_type}} discussion',
        previewText: 'I wanted to follow up on our recent conversation...',
        tags: ['Follow-up', 'Investment', 'Personal']
      },
      {
        id: 3,
        name: 'Portfolio Newsletter',
        category: 'Updates',
        usage: 8,
        lastUsed: '2024-07-15',
        subject: '{{quarter}} Portfolio Update - Key Highlights',
        previewText: 'Quarterly highlights from our portfolio companies...',
        tags: ['Newsletter', 'Portfolio', 'Quarterly']
      }
    ],
    recentEmails: [
      {
        id: 1,
        from: 'sarah.chen@deallab.com',
        to: 'lisa.park@medflow.com',
        subject: 'Re: Due Diligence Timeline',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        status: 'sent',
        dealName: 'HealthTech Acquisition',
        priority: 'high',
        hasAttachment: true,
        isRead: true,
        isStarred: false,
        tags: ['Due Diligence', 'Timeline']
      },
      {
        id: 2,
        from: 'david.kim@deallab.com',
        to: 'team@cloudops.com',
        subject: 'Investment Committee Decision',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        status: 'sent',
        dealName: 'SaaS Platform Investment',
        priority: 'high',
        hasAttachment: false,
        isRead: true,
        isStarred: true,
        tags: ['Investment', 'Decision']
      },
      {
        id: 3,
        from: 'michael.rodriguez@deallab.com',
        to: 'finance@medflow.com',
        subject: 'Financial Model Review Request',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
        status: 'delivered',
        dealName: 'HealthTech Acquisition',
        priority: 'medium',
        hasAttachment: true,
        isRead: false,
        isStarred: false,
        tags: ['Financial', 'Review']
      }
    ],
    metrics: {
      totalCampaigns: 12,
      activeCampaigns: 5,
      emailsSentToday: 47,
      emailsSentThisWeek: 234,
      avgOpenRate: 68.5,
      avgClickRate: 22.3,
      avgReplyRate: 8.7,
      unsubscribeRate: 1.2
    },
    automation: [
      {
        id: 1,
        name: 'New Deal Welcome Sequence',
        trigger: 'Deal creation',
        status: 'active',
        emails: 3,
        recipients: 156,
        lastTriggered: '2024-08-05'
      },
      {
        id: 2,
        name: 'Follow-up Reminder',
        trigger: 'No response in 3 days',
        status: 'active',
        emails: 2,
        recipients: 89,
        lastTriggered: '2024-08-04'
      }
    ]
  });

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-success/10 text-green-800',
      completed: 'bg-primary/10 text-blue-800',
      draft: 'bg-orange-100 text-orange-800',
      paused: 'bg-muted text-foreground',
      sent: 'bg-success/10 text-green-800',
      delivered: 'bg-primary/10 text-blue-800',
      failed: 'bg-destructive/10 text-red-800'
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

  const getPerformanceColor = (rate, type) => {
    if (type === 'open') {
      if (rate >= 60) return 'text-success';
      if (rate >= 40) return 'text-warning';
      return 'text-destructive';
    }
    if (type === 'click') {
      if (rate >= 20) return 'text-success';
      if (rate >= 10) return 'text-warning';
      return 'text-destructive';
    }
    if (type === 'reply') {
      if (rate >= 10) return 'text-success';
      if (rate >= 5) return 'text-warning';
      return 'text-destructive';
    }
    return 'text-muted-foreground';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTimestamp = (timestamp) => {
    return timestamp.toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* Email Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Campaigns</p>
                <p className="text-2xl font-bold text-foreground">
                  {emailData.metrics.totalCampaigns}
                </p>
              </div>
              <Mail className="h-8 w-8 text-primary" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-success mr-1" />
              <span className="text-success">
                {emailData.metrics.activeCampaigns} active
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Emails This Week</p>
                <p className="text-2xl font-bold text-foreground">
                  {emailData.metrics.emailsSentThisWeek}
                </p>
              </div>
              <Send className="h-8 w-8 text-success" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <Target className="h-4 w-4 text-primary mr-1" />
              <span className="text-primary">
                {emailData.metrics.emailsSentToday} today
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Open Rate</p>
                <p className={`text-2xl font-bold ${getPerformanceColor(emailData.metrics.avgOpenRate, 'open')}`}>
                  {emailData.metrics.avgOpenRate}%
                </p>
              </div>
              <Eye className="h-8 w-8 text-primary" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <BarChart3 className="h-4 w-4 text-primary mr-1" />
              <span className="text-primary">Industry: 55%</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Click Rate</p>
                <p className={`text-2xl font-bold ${getPerformanceColor(emailData.metrics.avgClickRate, 'click')}`}>
                  {emailData.metrics.avgClickRate}%
                </p>
              </div>
              <Target className="h-8 w-8 text-warning" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <BarChart3 className="h-4 w-4 text-warning mr-1" />
              <span className="text-warning">Industry: 15%</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search campaigns, emails, or templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-border rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-1" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-1" />
                Export
              </Button>
              <Button variant="primary" size="sm">
                <Plus className="w-4 h-4 mr-1" />
                New Campaign
              </Button>
            </div>
          </div>

          {/* View Switcher */}
          <div className="flex items-center space-x-2 mt-4">
            <Button
              variant={activeView === 'campaigns' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setActiveView('campaigns')}
            >
              <Mail className="w-4 h-4 mr-1" />
              Campaigns
            </Button>
            <Button
              variant={activeView === 'emails' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setActiveView('emails')}
            >
              <Inbox className="w-4 h-4 mr-1" />
              Recent Emails
            </Button>
            <Button
              variant={activeView === 'templates' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setActiveView('templates')}
            >
              <FileText className="w-4 h-4 mr-1" />
              Templates
            </Button>
            <Button
              variant={activeView === 'automation' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setActiveView('automation')}
            >
              <Zap className="w-4 h-4 mr-1" />
              Automation
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Campaigns View */}
      {activeView === 'campaigns' && (
        <div className="space-y-4">
          {emailData.campaigns.map((campaign) => (
            <Card key={campaign.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start space-x-3">
                      <Mail className="w-5 h-5 text-primary mt-1" />
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-foreground mb-1">
                          {campaign.name}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-2">
                          <span><strong>Deal:</strong> {campaign.dealName}</span>
                          <span><strong>Type:</strong> {campaign.type}</span>
                          <span><strong>Recipients:</strong> {campaign.recipients}</span>
                          {campaign.lastSent && (
                            <span><strong>Last Sent:</strong> {formatDate(campaign.lastSent)}</span>
                          )}
                        </div>
                        <div className="flex items-center space-x-2 mb-3">
                          <Badge className={getStatusColor(campaign.status)}>
                            {campaign.status}
                          </Badge>
                          <Badge className={getPriorityColor(campaign.priority)}>
                            {campaign.priority}
                          </Badge>
                          <Badge variant="outline">{campaign.template}</Badge>
                          {campaign.automation && (
                            <Badge variant="outline">
                              <Zap className="w-3 h-3 mr-1" />
                              Automated
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center space-x-6 text-sm">
                          <div className="flex items-center space-x-1">
                            <Eye className="w-4 h-4 text-primary" />
                            <span className={getPerformanceColor(campaign.openRate, 'open')}>
                              {campaign.opens}/{campaign.emailsSent} ({campaign.openRate}% opens)
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Target className="w-4 h-4 text-warning" />
                            <span className={getPerformanceColor(campaign.clickRate, 'click')}>
                              {campaign.clicks} ({campaign.clickRate}% clicks)
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MessageSquare className="w-4 h-4 text-success" />
                            <span className={getPerformanceColor(campaign.replyRate, 'reply')}>
                              {campaign.replies} ({campaign.replyRate}% replies)
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">
                      <BarChart3 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {campaign.nextSend && (
                  <div className="mt-4 p-3 bg-primary/5 rounded-lg">
                    <div className="flex items-center space-x-2 text-sm text-blue-800">
                      <Calendar className="w-4 h-4" />
                      <span>Next send scheduled for {formatDate(campaign.nextSend)}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Recent Emails View */}
      {activeView === 'emails' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Inbox className="w-5 h-5 mr-2" />
              Recent Emails
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {emailData.recentEmails.map((email) => (
                <div
                  key={email.id}
                  className={`flex items-center justify-between p-4 border rounded-lg ${
                    !email.isRead ? 'bg-primary/5 border-primary/20' : 'border-border'
                  }`}
                >
                  <div className="flex items-center space-x-3 flex-1">
                    <div className="flex items-center space-x-2">
                      {email.isStarred && <Star className="w-4 h-4 text-yellow-500" fill="currentColor" />}
                      <Mail className={`w-4 h-4 ${!email.isRead ? 'text-primary' : 'text-gray-400'}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className={`text-sm ${!email.isRead ? 'font-semibold' : 'font-medium'} text-foreground`}>
                          {email.subject}
                        </span>
                        {email.hasAttachment && <Link className="w-4 h-4 text-gray-400" />}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        From: {email.from} • To: {email.to} • {email.dealName}
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge className={getStatusColor(email.status)}>
                          {email.status}
                        </Badge>
                        <Badge className={getPriorityColor(email.priority)}>
                          {email.priority}
                        </Badge>
                        {email.tags.map((tag, index) => (
                          <Badge key={index} variant="outline">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-muted-foreground">
                      {formatTimestamp(email.timestamp)}
                    </span>
                    <div className="flex items-center space-x-1">
                      <Button variant="ghost" size="sm">
                        <Reply className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Forward className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Archive className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Templates View */}
      {activeView === 'templates' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Email Templates
              </div>
              <Button variant="primary" size="sm">
                <Plus className="w-4 h-4 mr-1" />
                New Template
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {emailData.templates.map((template) => (
                <div key={template.id} className="border border-border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-medium text-foreground">{template.name}</h4>
                      <p className="text-sm text-muted-foreground">{template.category}</p>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <FileText className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="mb-3">
                    <p className="text-sm font-medium text-foreground mb-1">Subject:</p>
                    <p className="text-sm text-muted-foreground">{template.subject}</p>
                  </div>
                  <div className="mb-3">
                    <p className="text-sm text-muted-foreground">{template.previewText}...</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {template.tags.map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Used {template.usage} times
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Automation View */}
      {activeView === 'automation' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Zap className="w-5 h-5 mr-2" />
                Email Automation
              </div>
              <Button variant="primary" size="sm">
                <Plus className="w-4 h-4 mr-1" />
                New Automation
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {emailData.automation.map((automation) => (
                <div key={automation.id} className="border border-border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Zap className="w-4 h-4 text-primary" />
                        <h4 className="font-medium text-foreground">{automation.name}</h4>
                        <Badge className={getStatusColor(automation.status)}>
                          {automation.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground mb-2">
                        <strong>Trigger:</strong> {automation.trigger}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>{automation.emails} emails in sequence</span>
                        <span>{automation.recipients} recipients</span>
                        <span>Last triggered: {formatDate(automation.lastTriggered)}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <BarChart3 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Settings className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default EmailIntegration;
