/**
 * Compliance Calendar Component
 * Manages fund formation and ongoing compliance deadlines and requirements
 */

import React, { useState } from 'react';
import {
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Bell,
  Plus,
  Eye,
  Users,
  Building,
  DollarSign
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

const ComplianceCalendar = ({ complianceEvents, upcomingDeadlines }) => {
  const [viewMode, setViewMode] = useState('month'); // month, week, list
  const [filterCategory, setFilterCategory] = useState('all');

  const categories = [
    { id: 'all', label: 'All Categories', color: 'bg-muted text-foreground' },
    { id: 'regulatory', label: 'Regulatory', color: 'bg-destructive/10 text-red-800' },
    { id: 'tax', label: 'Tax & Reporting', color: 'bg-primary/10 text-blue-800' },
    { id: 'compliance', label: 'Compliance', color: 'bg-success/10 text-green-800' },
    { id: 'investor', label: 'Investor Relations', color: 'bg-purple-100 text-purple-800' },
    { id: 'legal', label: 'Legal', color: 'bg-orange-100 text-orange-800' }
  ];

  const priorities = {
    high: { label: 'High', color: 'bg-destructive/10 text-red-800', icon: AlertTriangle },
    medium: { label: 'Medium', color: 'bg-orange-100 text-orange-800', icon: Clock },
    low: { label: 'Low', color: 'bg-success/10 text-green-800', icon: CheckCircle }
  };

  const getStatusColor = (status) => {
    const colors = {
      'completed': 'bg-success/10 text-green-800',
      'in-progress': 'bg-orange-100 text-orange-800',
      'pending': 'bg-primary/10 text-blue-800',
      'overdue': 'bg-destructive/10 text-red-800'
    };
    return colors[status] || 'bg-muted text-foreground';
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'regulatory':
        return <Building className="w-4 h-4" />;
      case 'tax':
        return <DollarSign className="w-4 h-4" />;
      case 'compliance':
        return <CheckCircle className="w-4 h-4" />;
      case 'investor':
        return <Users className="w-4 h-4" />;
      case 'legal':
        return <FileText className="w-4 h-4" />;
      default:
        return <Calendar className="w-4 h-4" />;
    }
  };

  const getDaysUntilDue = (dueDate) => {
    if (!dueDate) return null;
    const today = new Date();
    const due = new Date(dueDate);
    return Math.ceil((due - today) / (1000 * 60 * 60 * 24));
  };

  const filteredEvents = complianceEvents.filter(event => 
    filterCategory === 'all' || event.category === filterCategory
  );

  return (
    <div className="space-y-6">
      {/* Compliance Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Compliance Calendar Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-destructive/5 rounded-lg">
              <div className="text-2xl font-bold text-destructive">
                {upcomingDeadlines.filter(d => d.priority === 'high').length}
              </div>
              <div className="text-sm text-destructive">Critical Deadlines</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-warning">
                {upcomingDeadlines.filter(d => getDaysUntilDue(d.dueDate) <= 30).length}
              </div>
              <div className="text-sm text-orange-700">Due This Month</div>
            </div>
            <div className="text-center p-4 bg-success/5 rounded-lg">
              <div className="text-2xl font-bold text-success">
                {complianceEvents.filter(e => e.status === 'completed').length}
              </div>
              <div className="text-sm text-success">Completed</div>
            </div>
            <div className="text-center p-4 bg-primary/5 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {complianceEvents.length}
              </div>
              <div className="text-sm text-primary">Total Items</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calendar Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant={viewMode === 'month' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setViewMode('month')}
              >
                Month
              </Button>
              <Button
                variant={viewMode === 'week' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setViewMode('week')}
              >
                Week
              </Button>
              <Button
                variant={viewMode === 'list' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                List
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <select 
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-1 border border-border rounded-md text-sm"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.label}</option>
                ))}
              </select>
              <Button variant="primary" size="sm" className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Add Event
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Critical Deadlines Alert */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Critical Deadlines - Next 30 Days
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {upcomingDeadlines.slice(0, 5).map(deadline => {
              const daysUntil = getDaysUntilDue(deadline.dueDate);
              const priority = priorities[deadline.priority];
              const PriorityIcon = priority.icon;
              
              return (
                <div key={deadline.id} className={`flex items-center gap-4 p-4 rounded-lg border ${
                  daysUntil < 0 ? 'border-destructive/20 bg-destructive/5' :
                  daysUntil <= 7 ? 'border-orange-200 bg-orange-50' :
                  'border-primary/20 bg-primary/5'
                }`}>
                  <PriorityIcon className={`w-5 h-5 ${
                    daysUntil < 0 ? 'text-destructive' :
                    daysUntil <= 7 ? 'text-warning' :
                    'text-primary'
                  }`} />
                  <div className="flex-1">
                    <h4 className="font-medium">{deadline.title}</h4>
                    <p className="text-sm text-muted-foreground">{deadline.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className={categories.find(c => c.id === deadline.category)?.color}>
                        {getCategoryIcon(deadline.category)}
                        <span className="ml-1">{deadline.category}</span>
                      </Badge>
                      <Badge className={priority.color}>
                        {priority.label}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">
                      {new Date(deadline.dueDate).toLocaleDateString()}
                    </div>
                    <div className={`text-sm ${
                      daysUntil < 0 ? 'text-destructive' :
                      daysUntil <= 7 ? 'text-warning' :
                      'text-primary'
                    }`}>
                      {daysUntil < 0 ? `${Math.abs(daysUntil)} days overdue` :
                       daysUntil === 0 ? 'Due today' :
                       `${daysUntil} days remaining`}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Bell className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Compliance Events List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Compliance Events & Requirements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredEvents.map(event => (
              <div key={event.id} className="p-4 border border-border rounded-lg hover:bg-muted/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getCategoryIcon(event.category)}
                    <div>
                      <h4 className="font-medium text-foreground">{event.title}</h4>
                      <p className="text-sm text-muted-foreground">{event.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(event.status)}>
                      {event.status}
                    </Badge>
                    <Badge className={categories.find(c => c.id === event.category)?.color}>
                      {event.category}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">Due Date</div>
                    <div className="font-medium">
                      {event.dueDate ? new Date(event.dueDate).toLocaleDateString() : 'TBD'}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Frequency</div>
                    <div className="font-medium">{event.frequency || 'One-time'}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Owner</div>
                    <div className="font-medium">{event.owner || 'Unassigned'}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Entity</div>
                    <div className="font-medium">{event.entity || 'All Entities'}</div>
                  </div>
                </div>

                {event.requirements && event.requirements.length > 0 && (
                  <div className="mt-3">
                    <div className="text-sm text-muted-foreground mb-2">Requirements:</div>
                    <div className="space-y-1">
                      {event.requirements.map((req, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-success" />
                          <span>{req}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-2">
                    {event.notifications && (
                      <Badge variant="outline" className="text-xs">
                        <Bell className="w-3 h-3 mr-1" />
                        Notifications On
                      </Badge>
                    )}
                    {event.recurring && (
                      <Badge variant="outline" className="text-xs">
                        <Calendar className="w-3 h-3 mr-1" />
                        Recurring
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <FileText className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Regulatory Calendar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="w-5 h-5" />
            Regulatory Filing Calendar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-5 h-5 text-primary" />
                <div>
                  <div className="font-medium">Form D Filing</div>
                  <div className="text-sm text-muted-foreground">SEC Registration</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Due:</span>
                  <span className="font-medium text-destructive">Mar 15, 2024</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge className="bg-destructive/10 text-red-800">Overdue</Badge>
                </div>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <DollarSign className="w-5 h-5 text-success" />
                <div>
                  <div className="font-medium">Annual Tax Returns</div>
                  <div className="text-sm text-muted-foreground">All Fund Entities</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Due:</span>
                  <span className="font-medium">Apr 15, 2024</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge className="bg-orange-100 text-orange-800">Preparing</Badge>
                </div>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <Users className="w-5 h-5 text-primary" />
                <div>
                  <div className="font-medium">LP Annual Report</div>
                  <div className="text-sm text-muted-foreground">Investor Communications</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Due:</span>
                  <span className="font-medium">May 31, 2024</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge className="bg-primary/10 text-blue-800">Scheduled</Badge>
                </div>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <Building className="w-5 h-5 text-warning" />
                <div>
                  <div className="font-medium">Delaware Franchise Tax</div>
                  <div className="text-sm text-muted-foreground">State Registration</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Due:</span>
                  <span className="font-medium">Jun 1, 2024</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge className="bg-success/10 text-green-800">On Track</Badge>
                </div>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle className="w-5 h-5 text-muted-foreground" />
                <div>
                  <div className="font-medium">Compliance Review</div>
                  <div className="text-sm text-muted-foreground">Internal Audit</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Due:</span>
                  <span className="font-medium">Quarterly</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge className="bg-primary/10 text-blue-800">Ongoing</Badge>
                </div>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-5 h-5 text-muted-foreground" />
                <div>
                  <div className="font-medium">Board Resolutions</div>
                  <div className="text-sm text-muted-foreground">Corporate Actions</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Due:</span>
                  <span className="font-medium">As Needed</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge className="bg-muted text-foreground">Current</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ComplianceCalendar;
