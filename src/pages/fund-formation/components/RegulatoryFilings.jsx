/**
 * Regulatory Filings Component
 * Manages regulatory filings and compliance deadlines
 */

import React, { useState } from 'react';
import {
  Shield,
  FileText,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  Plus,
  Eye,
  Download,
  RefreshCw
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

const RegulatoryFilings = ({ regulatoryData, getStatusColor }) => {
  const [activeView, setActiveView] = useState('filings');

  const getFilingStatusIcon = (status) => {
    switch (status) {
      case 'submitted':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'in_progress':
        return <RefreshCw className="w-4 h-4 text-primary" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-warning" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
    }
  };

  const getPriorityColor = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const daysUntilDue = Math.ceil((due - today) / (1000 * 60 * 60 * 24));

    if (daysUntilDue < 7) return 'text-destructive';
    if (daysUntilDue < 14) return 'text-warning';
    return 'text-success';
  };

  const getDeadlineTypeColor = (type) => {
    const colors = {
      'regulatory': 'bg-destructive/10 text-red-800',
      'internal': 'bg-primary/10 text-blue-800',
      'operational': 'bg-success/10 text-green-800'
    };
    return colors[type] || 'bg-muted text-foreground';
  };

  return (
    <div className="space-y-6">
      {/* Regulatory Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Regulatory Compliance Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-success/5 rounded-lg">
              <div className="text-2xl font-bold text-success">
                {regulatoryData.filings.filter(f => f.status === 'submitted').length}
              </div>
              <div className="text-sm text-success">Submitted</div>
            </div>
            <div className="text-center p-4 bg-primary/5 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {regulatoryData.filings.filter(f => f.status === 'in_progress').length}
              </div>
              <div className="text-sm text-primary">In Progress</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-warning">
                {regulatoryData.filings.filter(f => f.status === 'pending').length}
              </div>
              <div className="text-sm text-orange-700">Pending</div>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-muted-foreground">
                {regulatoryData.deadlines.length}
              </div>
              <div className="text-sm text-foreground">Upcoming Deadlines</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* View Selector */}
      <div className="border-b border-border">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveView('filings')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeView === 'filings'
                ? 'border-blue-500 text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
            }`}
          >
            Regulatory Filings
          </button>
          <button
            onClick={() => setActiveView('deadlines')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeView === 'deadlines'
                ? 'border-blue-500 text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
            }`}
          >
            Compliance Calendar
          </button>
        </nav>
      </div>

      {/* Regulatory Filings */}
      {activeView === 'filings' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Regulatory Filings
              </div>
              <Button variant="primary" className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                New Filing
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {regulatoryData.filings.map(filing => (
                <div key={filing.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-4">
                    {getFilingStatusIcon(filing.status)}
                    <div>
                      <h4 className="font-medium text-foreground">{filing.type}</h4>
                      <p className="text-sm text-muted-foreground">{filing.description}</p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span>Jurisdiction: {filing.jurisdiction}</span>
                        <span>Assigned to: {filing.assignedTo}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className={`font-medium ${getPriorityColor(filing.dueDate)}`}>
                        Due: {new Date(filing.dueDate).toLocaleDateString()}
                      </div>
                      <Badge className={getStatusColor(filing.status)}>
                        {filing.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Compliance Calendar */}
      {activeView === 'deadlines' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Compliance Calendar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {regulatoryData.deadlines
                .sort((a, b) => new Date(a.date) - new Date(b.date))
                .map((deadline, index) => {
                  const daysUntil = Math.ceil((new Date(deadline.date) - new Date()) / (1000 * 60 * 60 * 24));
                  return (
                    <div key={index} className="flex items-center justify-between p-4 border border-border rounded-lg">
                      <div className="flex items-center gap-4">
                        <Calendar className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <h4 className="font-medium text-foreground">{deadline.task}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={getDeadlineTypeColor(deadline.type)}>
                              {deadline.type}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {new Date(deadline.date).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className={`font-medium ${getPriorityColor(deadline.date)}`}>
                          {daysUntil > 0 ? `${daysUntil} days` : daysUntil === 0 ? 'Today' : 'Overdue'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {daysUntil < 0 ? 'Overdue' : 'remaining'}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Critical Regulatory Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Critical Regulatory Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 border border-destructive/20 bg-destructive/5 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-red-900">Form D Filing Due Soon</h4>
                <p className="text-sm text-destructive">
                  SEC Form D notice of exempt offering must be filed within 15 days of first sale.
                </p>
                <div className="mt-2">
                  <Button size="sm" variant="outline" className="mr-2">
                    Prepare Filing
                  </Button>
                  <Button size="sm" variant="outline">
                    Set Reminder
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 border border-orange-200 bg-orange-50 rounded-lg">
              <Clock className="w-5 h-5 text-warning mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-orange-900">Blue Sky Filings in Progress</h4>
                <p className="text-sm text-orange-700">
                  Multi-state securities registrations are 60% complete. California and New York pending.
                </p>
                <div className="mt-2">
                  <Button size="sm" variant="outline" className="mr-2">
                    Check Status
                  </Button>
                  <Button size="sm" variant="outline">
                    Contact Counsel
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 border border-success/20 bg-success/5 rounded-lg">
              <CheckCircle className="w-5 h-5 text-success mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-green-900">Form ADV Successfully Filed</h4>
                <p className="text-sm text-success">
                  Investment adviser registration was approved by the SEC. Certificate received.
                </p>
                <div className="mt-2">
                  <Button size="sm" variant="outline">
                    Download Certificate
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Regulatory Checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Fund Formation Regulatory Checklist
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-success/5 rounded-lg">
              <CheckCircle className="w-5 h-5 text-success" />
              <div className="flex-1">
                <div className="font-medium text-green-900">Form ADV Filed</div>
                <div className="text-sm text-success">Investment adviser registration complete</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
              <RefreshCw className="w-5 h-5 text-warning" />
              <div className="flex-1">
                <div className="font-medium text-orange-900">Blue Sky Filings</div>
                <div className="text-sm text-orange-700">In progress - 60% complete</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-warning/5 rounded-lg">
              <Clock className="w-5 h-5 text-warning" />
              <div className="flex-1">
                <div className="font-medium text-yellow-900">Form D Notice</div>
                <div className="text-sm text-warning">Pending first sale to trigger filing requirement</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div className="flex-1">
                <div className="font-medium text-foreground">Annual Form PF</div>
                <div className="text-sm text-foreground">Not yet required - will be due after fund launch</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RegulatoryFilings;
