/**
 * Legal Entities Component
 * Manages fund legal entity structure and corporate records
 */

import React from 'react';
import {
  Building,
  FileText,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  Plus,
  Eye,
  Download,
  Edit
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

const LegalEntities = ({ entities, getStatusColor }) => {
  const getEntityTypeIcon = (type) => {
    switch (type) {
      case 'Fund Entity':
        return <Building className="w-5 h-5 text-primary" />;
      case 'General Partner':
        return <Building className="w-5 h-5 text-success" />;
      case 'Management Company':
        return <Building className="w-5 h-5 text-primary" />;
      default:
        return <Building className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'incorporated':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-warning" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
    }
  };

  const getEntityTypeColor = (type) => {
    const colors = {
      'Fund Entity': 'bg-primary/10 text-blue-800',
      'General Partner': 'bg-success/10 text-green-800',
      'Management Company': 'bg-purple-100 text-purple-800'
    };
    return colors[type] || 'bg-muted text-foreground';
  };

  const getDaysUntilDue = (dueDate) => {
    if (!dueDate) return null;
    const today = new Date();
    const due = new Date(dueDate);
    return Math.ceil((due - today) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-6">
      {/* Entity Structure Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="w-5 h-5" />
            Legal Entity Structure Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-success/5 rounded-lg">
              <div className="text-2xl font-bold text-success">
                {entities.filter(e => e.status === 'incorporated').length}
              </div>
              <div className="text-sm text-success">Incorporated</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-warning">
                {entities.filter(e => e.status === 'pending').length}
              </div>
              <div className="text-sm text-orange-700">Pending</div>
            </div>
            <div className="text-center p-4 bg-primary/5 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {entities.length}
              </div>
              <div className="text-sm text-primary">Total Entities</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Entity Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building className="w-5 h-5" />
              Legal Entities
            </div>
            <Button variant="primary" className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Entity
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {entities.map(entity => {
              const daysUntilDue = getDaysUntilDue(entity.annualFilingDue);
              return (
                <div key={entity.id} className="p-4 border border-border rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      {getEntityTypeIcon(entity.type)}
                      <div>
                        <h4 className="font-medium text-foreground">{entity.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={getEntityTypeColor(entity.type)}>
                            {entity.type}
                          </Badge>
                          <Badge className={getStatusColor(entity.status)}>
                            {entity.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Jurisdiction</div>
                      <div className="font-medium">{entity.jurisdiction}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Entity ID</div>
                      <div className="font-medium">{entity.entityId}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Registration Date</div>
                      <div className="font-medium">
                        {entity.registrationDate 
                          ? new Date(entity.registrationDate).toLocaleDateString()
                          : 'N/A'
                        }
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Annual Filing Due</div>
                      <div className={`font-medium ${
                        daysUntilDue && daysUntilDue < 30 ? 'text-destructive' : 
                        daysUntilDue && daysUntilDue < 60 ? 'text-warning' : 'text-success'
                      }`}>
                        {entity.annualFilingDue 
                          ? new Date(entity.annualFilingDue).toLocaleDateString()
                          : 'N/A'
                        }
                        {daysUntilDue && (
                          <div className="text-xs">
                            ({daysUntilDue} days)
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Entity Formation Workflow */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Entity Formation Workflow
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-3 bg-success/5 rounded-lg">
              <CheckCircle className="w-5 h-5 text-success" />
              <div className="flex-1">
                <div className="font-medium text-green-900">Fund Entity Formation</div>
                <div className="text-sm text-success">
                  CPP Growth Fund IV, L.P. successfully incorporated in Delaware
                </div>
              </div>
              <div className="text-sm text-success">Completed</div>
            </div>

            <div className="flex items-center gap-4 p-3 bg-success/5 rounded-lg">
              <CheckCircle className="w-5 h-5 text-success" />
              <div className="flex-1">
                <div className="font-medium text-green-900">General Partner Formation</div>
                <div className="text-sm text-success">
                  CPP GP IV, LLC incorporated with proper governance structure
                </div>
              </div>
              <div className="text-sm text-success">Completed</div>
            </div>

            <div className="flex items-center gap-4 p-3 bg-orange-50 rounded-lg">
              <Clock className="w-5 h-5 text-warning" />
              <div className="flex-1">
                <div className="font-medium text-orange-900">Management Company Formation</div>
                <div className="text-sm text-orange-700">
                  CPP Management IV, LLC pending final documentation review
                </div>
              </div>
              <div className="text-sm text-warning">In Progress</div>
            </div>

            <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div className="flex-1">
                <div className="font-medium text-foreground">Parallel/Feeder Funds</div>
                <div className="text-sm text-foreground">
                  Offshore feeder fund structure to be determined based on LP needs
                </div>
              </div>
              <div className="text-sm text-muted-foreground">Planned</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Corporate Records */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Corporate Records & Documentation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 border border-border rounded-lg hover:bg-muted/50">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-5 h-5 text-primary" />
                <div>
                  <div className="font-medium">Certificate of Formation</div>
                  <div className="text-sm text-muted-foreground">Fund Entity</div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Badge className="bg-success/10 text-green-800">Filed</Badge>
                <Button size="sm" variant="ghost">
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg hover:bg-muted/50">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-5 h-5 text-success" />
                <div>
                  <div className="font-medium">Operating Agreement</div>
                  <div className="text-sm text-muted-foreground">General Partner</div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Badge className="bg-success/10 text-green-800">Executed</Badge>
                <Button size="sm" variant="ghost">
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg hover:bg-muted/50">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-5 h-5 text-warning" />
                <div>
                  <div className="font-medium">Bylaws</div>
                  <div className="text-sm text-muted-foreground">Management Company</div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Badge className="bg-orange-100 text-orange-800">Draft</Badge>
                <Button size="sm" variant="ghost">
                  <Eye className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg hover:bg-muted/50">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-5 h-5 text-primary" />
                <div>
                  <div className="font-medium">EIN Applications</div>
                  <div className="text-sm text-muted-foreground">All Entities</div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Badge className="bg-success/10 text-green-800">Completed</Badge>
                <Button size="sm" variant="ghost">
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg hover:bg-muted/50">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-5 h-5 text-primary" />
                <div>
                  <div className="font-medium">Bank Account Opening</div>
                  <div className="text-sm text-muted-foreground">Fund Operations</div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Badge className="bg-orange-100 text-orange-800">In Progress</Badge>
                <Button size="sm" variant="ghost">
                  <Eye className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg hover:bg-muted/50">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-5 h-5 text-muted-foreground" />
                <div>
                  <div className="font-medium">Insurance Policies</div>
                  <div className="text-sm text-muted-foreground">D&O, E&O Coverage</div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Badge className="bg-warning/10 text-yellow-800">Pending</Badge>
                <Button size="sm" variant="ghost">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning" />
            Entity Action Items
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 border border-orange-200 bg-orange-50 rounded-lg">
              <Clock className="w-5 h-5 text-warning mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-orange-900">Complete Management Company Formation</h4>
                <p className="text-sm text-orange-700">
                  Finalize CPP Management IV, LLC documentation and file certificate of formation.
                </p>
                <div className="mt-2">
                  <Button size="sm" variant="outline" className="mr-2">
                    Review Documents
                  </Button>
                  <Button size="sm" variant="outline">
                    File Formation
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 border border-primary/20 bg-primary/5 rounded-lg">
              <FileText className="w-5 h-5 text-primary mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-blue-900">Setup Fund Banking Relationships</h4>
                <p className="text-sm text-primary">
                  Open fund accounts with selected banking partners and establish operational procedures.
                </p>
                <div className="mt-2">
                  <Button size="sm" variant="outline" className="mr-2">
                    Contact Banks
                  </Button>
                  <Button size="sm" variant="outline">
                    Schedule Meetings
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 border border-success/20 bg-success/5 rounded-lg">
              <CheckCircle className="w-5 h-5 text-success mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-green-900">Delaware Entity Formations Complete</h4>
                <p className="text-sm text-success">
                  Fund entity and general partner successfully incorporated with good standing certificates received.
                </p>
                <div className="mt-2">
                  <Button size="sm" variant="outline">
                    View Certificates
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

export default LegalEntities;
