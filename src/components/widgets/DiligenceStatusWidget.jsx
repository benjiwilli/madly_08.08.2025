import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  TrendingUp,
  Users,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { cn } from '../../utils/cn';

const MOCK_DILIGENCE_DATA = {
  overall: {
    completion: 67,
    totalItems: 156,
    completedItems: 104,
    pendingItems: 42,
    flaggedItems: 10
  },
  categories: [
    {
      name: 'Financial',
      completion: 85,
      items: 45,
      completed: 38,
      pending: 5,
      flagged: 2,
      color: 'bg-blue-500',
      trend: '+12%'
    },
    {
      name: 'Legal',
      completion: 72,
      items: 38,
      completed: 27,
      pending: 8,
      flagged: 3,
      color: 'bg-purple-500',
      trend: '+8%'
    },
    {
      name: 'Commercial',
      completion: 45,
      items: 42,
      completed: 19,
      pending: 18,
      flagged: 5,
      color: 'bg-green-500',
      trend: '+15%'
    },
    {
      name: 'Operational',
      completion: 58,
      items: 31,
      completed: 18,
      pending: 11,
      flagged: 2,
      color: 'bg-orange-500',
      trend: '+5%'
    }
  ],
  recentActivity: [
    {
      type: 'document_uploaded',
      description: 'Financial statements Q2 2024 uploaded',
      user: 'John Smith',
      timestamp: '2 hours ago',
      category: 'financial'
    },
    {
      type: 'checklist_completed',
      description: 'IP documentation review completed',
      user: 'Legal Team',
      timestamp: '4 hours ago',
      category: 'legal'
    },
    {
      type: 'qa_answered',
      description: 'Customer concentration question answered',
      user: 'Sarah Johnson',
      timestamp: '6 hours ago',
      category: 'commercial'
    }
  ],
  upcomingDeadlines: [
    {
      task: 'Environmental compliance review',
      category: 'operational',
      assignee: 'Operations Team',
      dueDate: '2024-08-05',
      priority: 'high'
    },
    {
      task: 'Customer contract analysis',
      category: 'legal',
      assignee: 'Legal Counsel',
      dueDate: '2024-08-07',
      priority: 'medium'
    },
    {
      task: 'Working capital deep dive',
      category: 'financial',
      assignee: 'CFO',
      dueDate: '2024-08-10',
      priority: 'high'
    }
  ]
};

export default function DiligenceStatusWidget({ dealId, compact = false, onNavigate }) {
  const data = MOCK_DILIGENCE_DATA;

  const getStatusColor = (completion) => {
    if (completion >= 90) return 'text-success bg-green-50';
    if (completion >= 70) return 'text-primary bg-blue-50';
    if (completion >= 50) return 'text-yellow-600 bg-yellow-50';
    return 'text-destructive bg-red-50';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getDaysUntilDue = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (compact) {
    return (
      <Card className="h-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Diligence Status
            </span>
            <Badge variant="outline" className={getStatusColor(data.overall.completion)}>
              {data.overall.completion}%
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Overall Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Overall Progress</span>
              <span>{data.overall.completedItems}/{data.overall.totalItems}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${data.overall.completion}%` }}
              />
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="space-y-2">
            <div className="text-sm font-medium">By Category</div>
            <div className="grid grid-cols-2 gap-2">
              {data.categories.map(category => (
                <div key={category.name} className="flex items-center gap-2">
                  <div className={cn("w-2 h-2 rounded-full", category.color)} />
                  <span className="text-xs">{category.name}</span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {category.completion}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t">
            <div className="text-center">
              <div className="text-lg font-semibold text-success">{data.overall.completedItems}</div>
              <div className="text-xs text-muted-foreground">Complete</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-yellow-600">{data.overall.pendingItems}</div>
              <div className="text-xs text-muted-foreground">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-destructive">{data.overall.flaggedItems}</div>
              <div className="text-xs text-muted-foreground">Flagged</div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Due Diligence Dashboard
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onNavigate?.('/diligence-hub')}
              className="flex items-center gap-1"
            >
              <span>View Details</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Overall Completion */}
            <div className="text-center">
              <div className="relative w-20 h-20 mx-auto mb-3">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-gray-200"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="transparent"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-primary"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="transparent"
                    strokeDasharray={`${data.overall.completion}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-bold">{data.overall.completion}%</span>
                </div>
              </div>
              <div className="font-medium">Overall Progress</div>
              <div className="text-sm text-muted-foreground">
                {data.overall.completedItems} of {data.overall.totalItems} items
              </div>
            </div>

            {/* Status Breakdown */}
            <div className="space-y-3">
              <div className="font-medium">Status Breakdown</div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Completed</span>
                  </div>
                  <span className="font-medium">{data.overall.completedItems}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm">Pending</span>
                  </div>
                  <span className="font-medium">{data.overall.pendingItems}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <span className="text-sm">Flagged</span>
                  </div>
                  <span className="font-medium">{data.overall.flaggedItems}</span>
                </div>
              </div>
            </div>

            {/* Category Progress */}
            <div className="space-y-3">
              <div className="font-medium">Category Progress</div>
              <div className="space-y-3">
                {data.categories.map(category => (
                  <div key={category.name} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={cn("w-3 h-3 rounded-full", category.color)} />
                        <span className="text-sm">{category.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{category.completion}%</span>
                        <TrendingUp className="w-3 h-3 text-green-500" />
                        <span className="text-xs text-success">{category.trend}</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className={cn("h-1.5 rounded-full", category.color)}
                        style={{ width: `${category.completion}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="space-y-3">
              <div className="font-medium">Recent Activity</div>
              <div className="space-y-3">
                {data.recentActivity.map((activity, index) => (
                  <div key={index} className="text-xs">
                    <div className="font-medium">{activity.description}</div>
                    <div className="text-muted-foreground flex items-center gap-2 mt-1">
                      <Users className="w-3 h-3" />
                      <span>{activity.user}</span>
                      <span>•</span>
                      <span>{activity.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Deadlines */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Upcoming Deadlines
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.upcomingDeadlines.map((deadline, index) => {
              const daysUntil = getDaysUntilDue(deadline.dueDate);
              const isOverdue = daysUntil < 0;
              const isUrgent = daysUntil <= 2 && daysUntil >= 0;
              
              return (
                <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className={cn("w-1 h-12 rounded-full", getPriorityColor(deadline.priority))} />
                  <div className="flex-1">
                    <div className="font-medium text-sm">{deadline.task}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                      <span>Assigned to {deadline.assignee}</span>
                      <span>•</span>
                      <span className="capitalize">{deadline.category}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={cn(
                      "text-sm font-medium",
                      isOverdue ? "text-destructive" : isUrgent ? "text-yellow-600" : "text-foreground"
                    )}>
                      {isOverdue 
                        ? `${Math.abs(daysUntil)} days overdue`
                        : daysUntil === 0 
                        ? "Due today"
                        : `${daysUntil} days left`
                      }
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(deadline.dueDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}