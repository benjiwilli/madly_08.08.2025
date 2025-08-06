/**
 * Formation Timeline Component
 * Tracks fund formation milestones and critical path activities
 */

import React from 'react';
import {
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  ArrowRight,
  Target,
  Users,
  FileText,
  Building
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

const FormationTimeline = ({ timelineData, fundDetails }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-success" />;
      case 'in-progress':
        return <Clock className="w-5 h-5 text-warning" />;
      case 'upcoming':
        return <Calendar className="w-5 h-5 text-primary" />;
      case 'delayed':
        return <AlertTriangle className="w-5 h-5 text-destructive" />;
      default:
        return <Calendar className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'completed': 'bg-success/10 text-green-800',
      'in-progress': 'bg-orange-100 text-orange-800',
      'upcoming': 'bg-primary/10 text-blue-800',
      'delayed': 'bg-destructive/10 text-red-800'
    };
    return colors[status] || 'bg-muted text-foreground';
  };

  const getPhaseIcon = (phase) => {
    switch (phase) {
      case 'Legal Structure':
        return <Building className="w-5 h-5 text-primary" />;
      case 'Documentation':
        return <FileText className="w-5 h-5 text-success" />;
      case 'Fundraising':
        return <Users className="w-5 h-5 text-primary" />;
      case 'Operations':
        return <Target className="w-5 h-5 text-warning" />;
      default:
        return <Calendar className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getDaysFromToday = (date) => {
    if (!date) return null;
    const today = new Date();
    const targetDate = new Date(date);
    return Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24));
  };

  const calculateProgress = (phase) => {
    const completed = phase.milestones.filter(m => m.status === 'completed').length;
    return Math.round((completed / phase.milestones.length) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Timeline Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Formation Timeline Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-primary/5 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {fundDetails.targetFirstClose}
              </div>
              <div className="text-sm text-primary">Target First Close</div>
            </div>
            <div className="text-center p-4 bg-success/5 rounded-lg">
              <div className="text-2xl font-bold text-success">
                {fundDetails.targetFinalClose}
              </div>
              <div className="text-sm text-success">Target Final Close</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {fundDetails.fundingTarget}
              </div>
              <div className="text-sm text-purple-700">Funding Target</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-warning">
                {fundDetails.overallProgress}%
              </div>
              <div className="text-sm text-orange-700">Overall Progress</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Critical Path */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Critical Path Activities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 border border-destructive/20 bg-destructive/5 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-destructive" />
              <div className="flex-1">
                <h4 className="font-medium text-red-900">SEC Form D Filing</h4>
                <p className="text-sm text-destructive">
                  Required before first closing - currently 5 days behind schedule
                </p>
                <div className="mt-2">
                  <Badge className="bg-destructive/10 text-red-800">Delayed</Badge>
                  <span className="ml-2 text-sm text-destructive">Due: Mar 15, 2024</span>
                </div>
              </div>
              <Button size="sm" variant="outline" className="text-destructive border-red-600">
                Expedite
              </Button>
            </div>

            <div className="flex items-center gap-4 p-4 border border-orange-200 bg-orange-50 rounded-lg">
              <Clock className="w-6 h-6 text-warning" />
              <div className="flex-1">
                <h4 className="font-medium text-orange-900">LPA Final Review</h4>
                <p className="text-sm text-orange-700">
                  Last round of investor comments incorporation in progress
                </p>
                <div className="mt-2">
                  <Badge className="bg-orange-100 text-orange-800">In Progress</Badge>
                  <span className="ml-2 text-sm text-warning">Due: Mar 20, 2024</span>
                </div>
              </div>
              <Button size="sm" variant="outline" className="text-warning border-orange-600">
                Track
              </Button>
            </div>

            <div className="flex items-center gap-4 p-4 border border-primary/20 bg-primary/5 rounded-lg">
              <Calendar className="w-6 h-6 text-primary" />
              <div className="flex-1">
                <h4 className="font-medium text-blue-900">Investor Commitments</h4>
                <p className="text-sm text-primary">
                  $180M committed, need $220M more for first close minimum
                </p>
                <div className="mt-2">
                  <Badge className="bg-primary/10 text-blue-800">On Track</Badge>
                  <span className="ml-2 text-sm text-primary">Target: Apr 1, 2024</span>
                </div>
              </div>
              <Button size="sm" variant="outline" className="text-primary border-blue-600">
                Review
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Formation Phases */}
      <div className="space-y-6">
        {timelineData.phases.map((phase, index) => {
          const progress = calculateProgress(phase);
          return (
            <Card key={phase.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getPhaseIcon(phase.name)}
                    {phase.name}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-sm text-muted-foreground">
                      {progress}% Complete
                    </div>
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {phase.milestones.map((milestone, milestoneIndex) => {
                    const daysFromToday = getDaysFromToday(milestone.dueDate);
                    return (
                      <div key={milestone.id} className="flex items-start gap-4">
                        <div className="flex flex-col items-center">
                          {getStatusIcon(milestone.status)}
                          {milestoneIndex < phase.milestones.length - 1 && (
                            <div className="w-px h-12 bg-gray-300 mt-2" />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-foreground">{milestone.title}</h4>
                            <div className="flex items-center gap-2">
                              <Badge className={getStatusColor(milestone.status)}>
                                {milestone.status}
                              </Badge>
                              {milestone.dueDate && (
                                <div className={`text-sm ${
                                  daysFromToday && daysFromToday < 0 ? 'text-destructive' :
                                  daysFromToday && daysFromToday < 7 ? 'text-warning' :
                                  'text-muted-foreground'
                                }`}>
                                  {new Date(milestone.dueDate).toLocaleDateString()}
                                  {daysFromToday && (
                                    <span className="ml-1">
                                      ({daysFromToday > 0 ? `${daysFromToday} days` : 
                                        `${Math.abs(daysFromToday)} days overdue`})
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{milestone.description}</p>
                          {milestone.owner && (
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-xs text-muted-foreground">Owner:</span>
                              <span className="text-xs font-medium text-foreground">{milestone.owner}</span>
                            </div>
                          )}
                          {milestone.dependencies && milestone.dependencies.length > 0 && (
                            <div className="mt-2">
                              <span className="text-xs text-muted-foreground">Dependencies:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {milestone.dependencies.map(dep => (
                                  <Badge key={dep} variant="outline" className="text-xs">
                                    {dep}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Next Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowRight className="w-5 h-5" />
            Next 30 Days
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 border border-border rounded-lg">
              <div className="w-2 h-2 bg-red-600 rounded-full" />
              <div className="flex-1">
                <div className="font-medium">Complete SEC Form D filing</div>
                <div className="text-sm text-muted-foreground">Due: March 15, 2024</div>
              </div>
              <Badge className="bg-destructive/10 text-red-800">Overdue</Badge>
            </div>

            <div className="flex items-center gap-3 p-3 border border-border rounded-lg">
              <div className="w-2 h-2 bg-orange-600 rounded-full" />
              <div className="flex-1">
                <div className="font-medium">Finalize LPA with investor comments</div>
                <div className="text-sm text-muted-foreground">Due: March 20, 2024</div>
              </div>
              <Badge className="bg-orange-100 text-orange-800">This Week</Badge>
            </div>

            <div className="flex items-center gap-3 p-3 border border-border rounded-lg">
              <div className="w-2 h-2 bg-blue-600 rounded-full" />
              <div className="flex-1">
                <div className="font-medium">Launch formal fundraising campaign</div>
                <div className="text-sm text-muted-foreground">Due: March 25, 2024</div>
              </div>
              <Badge className="bg-primary/10 text-blue-800">Upcoming</Badge>
            </div>

            <div className="flex items-center gap-3 p-3 border border-border rounded-lg">
              <div className="w-2 h-2 bg-green-600 rounded-full" />
              <div className="flex-1">
                <div className="font-medium">First investor call commitments</div>
                <div className="text-sm text-muted-foreground">Due: April 1, 2024</div>
              </div>
              <Badge className="bg-success/10 text-green-800">On Track</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timeline View */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Formation Timeline - 2024
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-300" />
            <div className="space-y-6">
              {[
                { date: 'Jan 2024', title: 'Fund Structure Planning', status: 'completed' },
                { date: 'Feb 2024', title: 'Legal Entity Formation', status: 'completed' },
                { date: 'Mar 2024', title: 'Documentation & Regulatory', status: 'in-progress' },
                { date: 'Apr 2024', title: 'First Close Campaign', status: 'upcoming' },
                { date: 'Jun 2024', title: 'Begin Investments', status: 'upcoming' },
                { date: 'Dec 2024', title: 'Final Close Target', status: 'upcoming' }
              ].map((item, index) => (
                <div key={index} className="relative flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center bg-white ${
                    item.status === 'completed' ? 'border-green-600' :
                    item.status === 'in-progress' ? 'border-orange-600' :
                    'border-border'
                  }`}>
                    {item.status === 'completed' && (
                      <CheckCircle className="w-5 h-5 text-success" />
                    )}
                    {item.status === 'in-progress' && (
                      <Clock className="w-5 h-5 text-warning" />
                    )}
                    {item.status === 'upcoming' && (
                      <div className="w-3 h-3 bg-gray-400 rounded-full" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{item.title}</div>
                    <div className="text-sm text-muted-foreground">{item.date}</div>
                  </div>
                  <Badge className={getStatusColor(item.status)}>
                    {item.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FormationTimeline;
