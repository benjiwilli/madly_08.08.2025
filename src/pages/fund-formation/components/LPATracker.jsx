/**
 * LPA Tracker Component
 * Tracks Limited Partnership Agreement terms and negotiations
 */

import React, { useState } from 'react';
import {
  Scale,
  Users,
  CheckCircle,
  Clock,
  AlertTriangle,
  MessageSquare,
  FileText,
  Eye,
  Edit,
  Plus
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

const LPATracker = ({ lpaData, getStatusColor }) => {
  const [activeSection, setActiveSection] = useState('terms');

  const getTermStatusIcon = (status) => {
    switch (status) {
      case 'finalized':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'under_review':
        return <Clock className="w-4 h-4 text-orange-600" />;
      case 'draft':
        return <Edit className="w-4 h-4 text-gray-600" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
    }
  };

  const getNegotiationStatusColor = (status) => {
    const colors = {
      'active': 'bg-orange-100 text-orange-800',
      'resolved': 'bg-green-100 text-green-800',
      'pending': 'bg-yellow-100 text-yellow-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* LPA Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="w-5 h-5" />
            LPA Development Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {lpaData.keyTerms.filter(t => t.status === 'finalized').length}
              </div>
              <div className="text-sm text-green-700">Terms Finalized</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {lpaData.keyTerms.filter(t => t.status === 'under_review').length}
              </div>
              <div className="text-sm text-orange-700">Under Review</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-600">
                {lpaData.keyTerms.filter(t => t.status === 'draft').length}
              </div>
              <div className="text-sm text-gray-700">In Draft</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveSection('terms')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeSection === 'terms'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Key Terms
          </button>
          <button
            onClick={() => setActiveSection('negotiations')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeSection === 'negotiations'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Negotiations
          </button>
        </nav>
      </div>

      {/* Key Terms Section */}
      {activeSection === 'terms' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Key LPA Terms
              </div>
              <Button variant="outline" className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Add Term
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {lpaData.keyTerms.map((term, index) => (
                <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-4">
                    {getTermStatusIcon(term.status)}
                    <div>
                      <h4 className="font-medium text-gray-900">{term.term}</h4>
                      <p className="text-sm text-gray-600">{term.notes}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-medium text-gray-900">{term.value}</div>
                      <Badge className={getStatusColor(term.status)}>
                        {term.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Negotiations Section */}
      {activeSection === 'negotiations' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Active Negotiations
                </div>
                <Button variant="outline" className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  New Negotiation
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {lpaData.negotiations.map(negotiation => (
                  <div key={negotiation.id} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <h4 className="font-medium text-gray-900">{negotiation.investor}</h4>
                        <Badge className={getNegotiationStatusColor(negotiation.status)}>
                          {negotiation.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        Last updated: {negotiation.lastUpdate}
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="text-sm font-medium text-gray-700">Issues:</div>
                      <div className="flex flex-wrap gap-2">
                        {negotiation.issues.map((issue, index) => (
                          <Badge key={index} variant="outline">
                            {issue}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        Assigned to: {negotiation.assignedTo}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline">
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Add Note
                        </Button>
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 mr-1" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Term Negotiation History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Recent Negotiation Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                  <div>
                    <div className="font-medium">CalPERS management fee reduction agreed</div>
                    <div className="text-sm text-gray-600">
                      Reduced to 1.75% for years 1-5 • Sarah Johnson • 2 days ago
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg">
                  <div className="w-2 h-2 bg-orange-600 rounded-full mt-2"></div>
                  <div>
                    <div className="font-medium">University Endowment ESG provisions under review</div>
                    <div className="text-sm text-gray-600">
                      Enhanced ESG reporting requirements • Michael Chen • 1 week ago
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <div>
                    <div className="font-medium">Pension Fund co-investment terms finalized</div>
                    <div className="text-sm text-gray-600">
                      Right to participate in 25% of deals • Legal Team • 1 week ago
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Critical Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            Critical LPA Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 border border-red-200 bg-red-50 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-red-900">Key Person Provision Pending</h4>
                <p className="text-sm text-red-700">
                  Key person provision must be finalized before marketing phase begins.
                </p>
                <div className="mt-2">
                  <Button size="sm" variant="outline">
                    Schedule Review
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 border border-yellow-200 bg-yellow-50 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-yellow-900">Investment Period Review</h4>
                <p className="text-sm text-yellow-700">
                  Extension option terms need final approval from investment committee.
                </p>
                <div className="mt-2">
                  <Button size="sm" variant="outline">
                    Request Approval
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LPATracker;
