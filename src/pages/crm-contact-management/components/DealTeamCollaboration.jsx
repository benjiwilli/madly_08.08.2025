/**
 * Deal Team Collaboration Component
 * Manages team collaboration, task assignments, and deal workflow coordination
 */

import React, { useState } from 'react';
import {
  Users,
  MessageSquare,
  Calendar,
  CheckSquare,
  Clock,
  AlertTriangle,
  Filter,
  Download,
  Eye,
  User,
  FileText,
  Activity,
  Bell,
  Star,
  Target,
  Briefcase,
  TrendingUp
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

const DealTeamCollaboration = () => {
  const [activeView, setActiveView] = useState('teams');
  const [selectedDeal, setSelectedDeal] = useState('all');
  const [taskFilter, setTaskFilter] = useState('all');

  // Sample team collaboration data
  const [collaborationData] = useState({
    dealTeams: [
      {
        id: 1,
        dealName: 'HealthTech Acquisition',
        company: 'MedFlow Systems',
        dealValue: 125000000,
        stage: 'Due Diligence',
        priority: 'HIGH',
        teamLead: 'Sarah Chen',
        members: [
          { 
            id: 1, 
            name: 'Sarah Chen', 
            role: 'Deal Lead', 
            avatar: null,
            status: 'active',
            workload: 85,
            expertise: ['Healthcare', 'Technology']
          },
          { 
            id: 2, 
            name: 'Michael Rodriguez', 
            role: 'Financial Analyst', 
            avatar: null,
            status: 'active',
            workload: 70,
            expertise: ['Financial Modeling', 'Valuation']
          },
          { 
            id: 3, 
            name: 'Jennifer Walsh', 
            role: 'Legal Counsel', 
            avatar: null,
            status: 'busy',
            workload: 95,
            expertise: ['M&A Law', 'Regulatory']
          },
          { 
            id: 4, 
            name: 'David Kim', 
            role: 'Technical DD', 
            avatar: null,
            status: 'active',
            workload: 60,
            expertise: ['Technology', 'Operations']
          }
        ],
        recentActivity: [
          {
            id: 1,
            type: 'task_completed',
            user: 'Michael Rodriguez',
            description: 'Completed financial model review',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
          },
          {
            id: 2,
            type: 'comment',
            user: 'Sarah Chen',
            description: 'Updated due diligence timeline',
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000)
          }
        ],
        tasks: [
          {
            id: 1,
            title: 'Complete management interviews',
            assignee: 'Sarah Chen',
            dueDate: '2024-08-10',
            status: 'in_progress',
            priority: 'high'
          },
          {
            id: 2,
            title: 'Legal document review',
            assignee: 'Jennifer Walsh',
            dueDate: '2024-08-08',
            status: 'pending',
            priority: 'high'
          },
          {
            id: 3,
            title: 'Technology assessment',
            assignee: 'David Kim',
            dueDate: '2024-08-12',
            status: 'in_progress',
            priority: 'medium'
          }
        ]
      },
      {
        id: 2,
        dealName: 'SaaS Platform Investment',
        company: 'CloudOps Pro',
        dealValue: 85000000,
        stage: 'Proposal',
        priority: 'HIGH',
        teamLead: 'David Kim',
        members: [
          { 
            id: 5, 
            name: 'David Kim', 
            role: 'Deal Lead', 
            avatar: null,
            status: 'active',
            workload: 80,
            expertise: ['SaaS', 'Technology']
          },
          { 
            id: 6, 
            name: 'Amanda Foster', 
            role: 'Investment Analyst', 
            avatar: null,
            status: 'active',
            workload: 75,
            expertise: ['Market Analysis', 'Strategy']
          },
          { 
            id: 7, 
            name: 'Robert Taylor', 
            role: 'Industry Expert', 
            avatar: null,
            status: 'active',
            workload: 40,
            expertise: ['SaaS', 'B2B']
          }
        ],
        recentActivity: [
          {
            id: 3,
            type: 'document_upload',
            user: 'Amanda Foster',
            description: 'Uploaded market analysis report',
            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000)
          }
        ],
        tasks: [
          {
            id: 4,
            title: 'Prepare investment proposal',
            assignee: 'David Kim',
            dueDate: '2024-08-15',
            status: 'in_progress',
            priority: 'high'
          },
          {
            id: 5,
            title: 'Market research analysis',
            assignee: 'Amanda Foster',
            dueDate: '2024-08-09',
            status: 'completed',
            priority: 'medium'
          }
        ]
      }
    ],
    teamMetrics: {
      activeDeals: 8,
      totalTasks: 47,
      completedTasks: 32,
      overdueTasks: 3,
      avgTeamSize: 4.2,
      collaborationScore: 8.7
    },
    notifications: [
      {
        id: 1,
        type: 'task_due',
        message: 'Legal document review due tomorrow',
        deal: 'HealthTech Acquisition',
        priority: 'high',
        timestamp: new Date(Date.now() - 30 * 60 * 1000)
      },
      {
        id: 2,
        type: 'team_mention',
        message: 'Sarah Chen mentioned you in deal notes',
        deal: 'SaaS Platform Investment',
        priority: 'medium',
        timestamp: new Date(Date.now() - 60 * 60 * 1000)
      }
    ]
  });

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-success/10 text-green-800',
      busy: 'bg-orange-100 text-orange-800',
      away: 'bg-muted text-foreground'
    };
    return colors[status] || 'bg-muted text-foreground';
  };

  const getTaskStatusColor = (status) => {
    const colors = {
      completed: 'bg-success/10 text-green-800',
      in_progress: 'bg-primary/10 text-blue-800',
      pending: 'bg-orange-100 text-orange-800',
      overdue: 'bg-destructive/10 text-red-800'
    };
    return colors[status] || 'bg-muted text-foreground';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      HIGH: 'bg-destructive/10 text-red-800',
      MEDIUM: 'bg-orange-100 text-orange-800',
      LOW: 'bg-success/10 text-green-800',
      high: 'bg-destructive/10 text-red-800',
      medium: 'bg-orange-100 text-orange-800',
      low: 'bg-success/10 text-green-800'
    };
    return colors[priority] || 'bg-muted text-foreground';
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'task_completed':
        return <CheckSquare className="w-4 h-4 text-success" />;
      case 'comment':
        return <MessageSquare className="w-4 h-4 text-primary" />;
      case 'document_upload':
        return <FileText className="w-4 h-4 text-primary" />;
      case 'meeting_scheduled':
        return <Calendar className="w-4 h-4 text-warning" />;
      default:
        return <Activity className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getWorkloadColor = (workload) => {
    if (workload >= 90) return 'text-destructive';
    if (workload >= 75) return 'text-warning';
    if (workload >= 50) return 'text-primary';
    return 'text-success';
  };

  const filteredDeals = selectedDeal === 'all' 
    ? collaborationData.dealTeams 
    : collaborationData.dealTeams.filter(deal => deal.id.toString() === selectedDeal);

  return (
    <div className="space-y-6">
      {/* Team Collaboration Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Deals</p>
                <p className="text-2xl font-bold text-foreground">
                  {collaborationData.teamMetrics.activeDeals}
                </p>
              </div>
              <Briefcase className="h-8 w-8 text-primary" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-success mr-1" />
              <span className="text-success">All teams active</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Tasks</p>
                <p className="text-2xl font-bold text-foreground">
                  {collaborationData.teamMetrics.totalTasks}
                </p>
              </div>
              <CheckSquare className="h-8 w-8 text-success" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <Target className="h-4 w-4 text-primary mr-1" />
              <span className="text-primary">
                {collaborationData.teamMetrics.completedTasks} completed
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Collaboration Score</p>
                <p className="text-2xl font-bold text-foreground">
                  {collaborationData.teamMetrics.collaborationScore}/10
                </p>
              </div>
              <Star className="h-8 w-8 text-warning" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <Star className="h-4 w-4 text-warning mr-1" />
              <span className="text-warning">Excellent teamwork</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Overdue Tasks</p>
                <p className="text-2xl font-bold text-foreground">
                  {collaborationData.teamMetrics.overdueTasks}
                </p>
              </div>
              <Clock className="h-8 w-8 text-warning" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <AlertTriangle className="h-4 w-4 text-warning mr-1" />
              <span className="text-warning">Needs attention</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Switcher */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant={activeView === 'teams' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveView('teams')}
              >
                <Users className="w-4 h-4 mr-1" />
                Deal Teams
              </Button>
              <Button
                variant={activeView === 'tasks' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveView('tasks')}
              >
                <CheckSquare className="w-4 h-4 mr-1" />
                Tasks
              </Button>
              <Button
                variant={activeView === 'activity' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveView('activity')}
              >
                <Activity className="w-4 h-4 mr-1" />
                Activity
              </Button>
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
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-foreground mb-1">
                Deal Filter
              </label>
              <select
                value={selectedDeal}
                onChange={(e) => setSelectedDeal(e.target.value)}
                className="w-full border-border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Deals</option>
                {collaborationData.dealTeams.map((deal) => (
                  <option key={deal.id} value={deal.id.toString()}>
                    {deal.dealName}
                  </option>
                ))}
              </select>
            </div>
            {activeView === 'tasks' && (
              <div className="flex-1">
                <label className="block text-sm font-medium text-foreground mb-1">
                  Task Status
                </label>
                <select
                  value={taskFilter}
                  onChange={(e) => setTaskFilter(e.target.value)}
                  className="w-full border-border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Tasks</option>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Deal Teams View */}
      {activeView === 'teams' && (
        <div className="space-y-6">
          {filteredDeals.map((deal) => (
            <Card key={deal.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{deal.dealName}</h3>
                    <p className="text-sm text-muted-foreground">{deal.company}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">
                      ${(deal.dealValue / 1000000).toFixed(0)}M
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{deal.stage}</Badge>
                      <Badge className={getPriorityColor(deal.priority)}>
                        {deal.priority}
                      </Badge>
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Team Members */}
                  <div>
                    <h4 className="font-medium text-foreground mb-3 flex items-center">
                      <Users className="w-4 h-4 mr-2" />
                      Team Members ({deal.members.length})
                    </h4>
                    <div className="space-y-3">
                      {deal.members.map((member) => (
                        <div key={member.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                              <User className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                              <div className="font-medium text-foreground">{member.name}</div>
                              <div className="text-sm text-muted-foreground">{member.role}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className={getStatusColor(member.status)}>
                              {member.status}
                            </Badge>
                            <div className={`text-sm mt-1 ${getWorkloadColor(member.workload)}`}>
                              {member.workload}% workload
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent Activity & Tasks */}
                  <div>
                    <h4 className="font-medium text-foreground mb-3 flex items-center">
                      <Activity className="w-4 h-4 mr-2" />
                      Recent Activity
                    </h4>
                    <div className="space-y-3 mb-6">
                      {deal.recentActivity.map((activity) => (
                        <div key={activity.id} className="flex items-start space-x-3">
                          {getActivityIcon(activity.type)}
                          <div className="flex-1">
                            <p className="text-sm text-foreground">{activity.description}</p>
                            <div className="text-xs text-muted-foreground mt-1">
                              {activity.user} • {activity.timestamp.toLocaleTimeString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <h4 className="font-medium text-foreground mb-3 flex items-center">
                      <CheckSquare className="w-4 h-4 mr-2" />
                      Active Tasks ({deal.tasks.length})
                    </h4>
                    <div className="space-y-2">
                      {deal.tasks.map((task) => (
                        <div key={task.id} className="flex items-center justify-between p-2 border border-border rounded">
                          <div className="flex-1">
                            <div className="text-sm font-medium text-foreground">{task.title}</div>
                            <div className="text-xs text-muted-foreground">
                              {task.assignee} • Due: {new Date(task.dueDate).toLocaleDateString()}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className={getTaskStatusColor(task.status)}>
                              {task.status.replace('_', ' ')}
                            </Badge>
                            <Badge className={getPriorityColor(task.priority)}>
                              {task.priority}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <User className="w-4 h-4" />
                    <span>Team Lead: {deal.teamLead}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <MessageSquare className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Calendar className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Tasks View */}
      {activeView === 'tasks' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CheckSquare className="w-5 h-5 mr-2" />
              All Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {collaborationData.dealTeams
                .flatMap(deal => deal.tasks.map(task => ({ ...task, dealName: deal.dealName })))
                .filter(task => taskFilter === 'all' || task.status === taskFilter)
                .map((task) => (
                  <div key={`${task.dealName}-${task.id}`} className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground">{task.title}</h4>
                      <p className="text-sm text-muted-foreground">{task.dealName}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={getTaskStatusColor(task.status)}>
                          {task.status.replace('_', ' ')}
                        </Badge>
                        <Badge className={getPriorityColor(task.priority)}>
                          {task.priority}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-foreground">{task.assignee}</div>
                      <div className="text-sm text-muted-foreground">
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Activity View */}
      {activeView === 'activity' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Team Activity Feed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {collaborationData.dealTeams
                .flatMap(deal => deal.recentActivity.map(activity => ({ 
                  ...activity, 
                  dealName: deal.dealName 
                })))
                .sort((a, b) => b.timestamp - a.timestamp)
                .map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 border border-border rounded-lg">
                    {getActivityIcon(activity.type)}
                    <div className="flex-1">
                      <p className="text-sm text-foreground">{activity.description}</p>
                      <div className="text-xs text-muted-foreground mt-1">
                        {activity.user} • {activity.dealName} • {activity.timestamp.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="w-5 h-5 mr-2" />
            Team Notifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {collaborationData.notifications.map((notification) => (
              <div
                key={notification.id}
                className={`flex items-start space-x-3 p-3 rounded-lg ${
                  notification.priority === 'high' ? 'bg-destructive/5 border border-destructive/20' :
                  notification.priority === 'medium' ? 'bg-orange-50 border border-orange-200' :
                  'bg-primary/5 border border-primary/20'
                }`}
              >
                <Bell className={`w-4 h-4 mt-0.5 ${
                  notification.priority === 'high' ? 'text-destructive' :
                  notification.priority === 'medium' ? 'text-warning' :
                  'text-primary'
                }`} />
                <div className="flex-1">
                  <p className="text-sm text-foreground">{notification.message}</p>
                  <div className="text-xs text-muted-foreground mt-1">
                    {notification.deal} • {notification.timestamp.toLocaleTimeString()}
                  </div>
                </div>
                <Badge className={getPriorityColor(notification.priority)}>
                  {notification.priority}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DealTeamCollaboration;
