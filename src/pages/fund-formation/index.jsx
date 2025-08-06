/**
 * Fund Formation & Legal Hub
 * Comprehensive fund formation and legal document management platform
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Scale,
  FileText,
  Calendar,
  Building,
  Users,
  CheckCircle,
  AlertTriangle,
  Clock,
  Plus,
  Download,
  Upload,
  Search,
  Filter,
  Eye,
  Edit,
  MoreHorizontal,
  Briefcase,
  Gavel,
  Shield,
  Folder,
  AlertCircle,
  Target,
  TrendingUp,
  BarChart3
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Breadcrumb from '../../components/ui/Breadcrumb';
import PageToolbar from '../../components/layout/PageToolbar';
import QuickActionToolbar from '../../components/ui/QuickActionToolbar';
import PageScaffold from '../../components/layout/PageScaffold';
import Toolbar from '../../components/layout/Toolbar';

// Components
import DocumentManager from './components/DocumentManager';
import LPATracker from './components/LPATracker';
import RegulatoryFilings from './components/RegulatoryFilings';
import LegalEntities from './components/LegalEntities';
import ComplianceCalendar from './components/ComplianceCalendar';
import FormationTimeline from './components/FormationTimeline';

const FundFormationHub = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedFund, setSelectedFund] = useState('fund_001');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Sample fund formation data
  const formationData = useMemo(() => ({
    funds: [
      {
        id: 'fund_001',
        name: 'CPP Growth Fund IV',
        status: 'formation',
        stage: 'documentation',
        progress: 65,
        targetSize: 500000000,
        targetClose: '2024-06-30',
        launchDate: '2024-01-15',
        fundType: 'Private Equity',
        jurisdiction: 'Delaware',
        manager: 'CPP Capital Management',
        legalCounsel: 'Kirkland & Ellis',
        teamLead: 'Sarah Johnson'
      },
      {
        id: 'fund_002',
        name: 'CPP Healthcare Opportunities III',
        status: 'active',
        stage: 'deployed',
        progress: 100,
        targetSize: 300000000,
        targetClose: '2023-12-31',
        launchDate: '2023-06-01',
        fundType: 'Sector Focus',
        jurisdiction: 'Delaware',
        manager: 'CPP Healthcare Partners',
        legalCounsel: 'Latham & Watkins',
        teamLead: 'Michael Chen'
      }
    ],
    documentation: {
      fundDocuments: [
        {
          id: 'doc_001',
          name: 'Limited Partnership Agreement',
          type: 'LPA',
          status: 'draft',
          version: '3.2',
          lastModified: '2024-01-20',
          assignedTo: 'Legal Team',
          priority: 'high',
          dueDate: '2024-02-15'
        },
        {
          id: 'doc_002',
          name: 'Private Placement Memorandum',
          type: 'PPM',
          status: 'review',
          version: '2.1',
          lastModified: '2024-01-18',
          assignedTo: 'Investment Team',
          priority: 'high',
          dueDate: '2024-02-10'
        },
        {
          id: 'doc_003',
          name: 'Subscription Agreement',
          type: 'Subscription',
          status: 'approved',
          version: '1.0',
          lastModified: '2024-01-15',
          assignedTo: 'Legal Team',
          priority: 'medium',
          dueDate: '2024-02-01'
        }
      ],
      templates: [
        { name: 'LPA Template - PE Standard', category: 'LPA', usage: 45 },
        { name: 'PPM Template - Healthcare', category: 'PPM', usage: 23 },
        { name: 'Side Letter Template', category: 'Side Letters', usage: 67 },
        { name: 'Subscription Agreement', category: 'Subscription', usage: 34 }
      ]
    },
    lpaTracking: {
      keyTerms: [
        { term: 'Management Fee', status: 'finalized', value: '2.0% / 1.5%', notes: 'Years 1-5 / Years 6+' },
        { term: 'Carried Interest', status: 'finalized', value: '20%', notes: 'Subject to 8% hurdle' },
        { term: 'Hurdle Rate', status: 'finalized', value: '8%', notes: 'IRR hurdle' },
        { term: 'Investment Period', status: 'under_review', value: '5 years', notes: 'With 2-year extension option' },
        { term: 'Fund Life', status: 'finalized', value: '10 years', notes: 'With extension options' },
        { term: 'Key Person Provision', status: 'draft', value: 'TBD', notes: 'Pending final team structure' }
      ],
      negotiations: [
        {
          id: 'neg_001',
          investor: 'CalPERS',
          issues: ['Management Fee Reduction', 'Co-investment Rights'],
          status: 'active',
          lastUpdate: '2024-01-18',
          assignedTo: 'Sarah Johnson'
        },
        {
          id: 'neg_002',
          investor: 'University Endowment',
          issues: ['ESG Reporting Requirements'],
          status: 'resolved',
          lastUpdate: '2024-01-15',
          assignedTo: 'Michael Chen'
        }
      ]
    },
    regulatory: {
      filings: [
        {
          id: 'filing_001',
          type: 'Form D',
          jurisdiction: 'SEC',
          status: 'pending',
          dueDate: '2024-02-20',
          description: 'Notice of Exempt Offering',
          assignedTo: 'Compliance Team'
        },
        {
          id: 'filing_002',
          type: 'Form ADV',
          jurisdiction: 'SEC',
          status: 'submitted',
          dueDate: '2024-01-30',
          description: 'Investment Adviser Registration',
          assignedTo: 'Compliance Team'
        },
        {
          id: 'filing_003',
          type: 'Blue Sky Filing',
          jurisdiction: 'Multi-State',
          status: 'in_progress',
          dueDate: '2024-03-01',
          description: 'State Securities Registrations',
          assignedTo: 'Legal Team'
        }
      ],
      deadlines: [
        { date: '2024-02-01', task: 'Q4 2023 Form PF Filing', type: 'regulatory' },
        { date: '2024-02-15', task: 'Annual Compliance Review', type: 'internal' },
        { date: '2024-03-01', task: 'Blue Sky Filings Complete', type: 'regulatory' },
        { date: '2024-03-15', task: 'Audit Firm Selection', type: 'operational' }
      ]
    },
    entities: [
      {
        id: 'entity_001',
        name: 'CPP Growth Fund IV, L.P.',
        type: 'Fund Entity',
        jurisdiction: 'Delaware',
        status: 'incorporated',
        entityId: 'DE-LP-7234156',
        registrationDate: '2024-01-10',
        annualFilingDue: '2024-12-31'
      },
      {
        id: 'entity_002',
        name: 'CPP GP IV, LLC',
        type: 'General Partner',
        jurisdiction: 'Delaware',
        status: 'incorporated',
        entityId: 'DE-LLC-7234157',
        registrationDate: '2024-01-10',
        annualFilingDue: '2024-12-31'
      },
      {
        id: 'entity_003',
        name: 'CPP Management IV, LLC',
        type: 'Management Company',
        jurisdiction: 'Delaware',
        status: 'pending',
        entityId: 'Pending',
        registrationDate: null,
        annualFilingDue: null
      }
    ],
    timeline: [
      {
        phase: 'Pre-Formation',
        status: 'completed',
        startDate: '2023-10-01',
        endDate: '2023-12-31',
        tasks: ['Fund Strategy Development', 'Legal Structure Planning', 'Initial Documentation']
      },
      {
        phase: 'Documentation',
        status: 'active',
        startDate: '2024-01-01',
        endDate: '2024-03-31',
        tasks: ['LPA Drafting', 'PPM Preparation', 'Regulatory Filings']
      },
      {
        phase: 'Marketing',
        status: 'scheduled',
        startDate: '2024-04-01',
        endDate: '2024-06-30',
        tasks: ['Investor Presentations', 'Due Diligence', 'Subscription Collection']
      },
      {
        phase: 'Final Close',
        status: 'scheduled',
        startDate: '2024-07-01',
        endDate: '2024-07-31',
        tasks: ['Final Documentation', 'Fund Launch', 'Investment Operations']
      }
    ]
  }), []);

  const currentFund = formationData.funds.find(f => f.id === selectedFund);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      notation: amount >= 1000000 ? 'compact' : 'standard'
    }).format(amount);
  };

  const getStatusColor = (status) => {
    const colors = {
      'formation': 'bg-primary/10 text-blue-800',
      'active': 'bg-success/10 text-green-800',
      'pending': 'bg-warning/10 text-yellow-800',
      'completed': 'bg-success/10 text-green-800',
      'draft': 'bg-muted text-foreground',
      'review': 'bg-orange-100 text-orange-800',
      'approved': 'bg-success/10 text-green-800',
      'submitted': 'bg-primary/10 text-blue-800',
      'in_progress': 'bg-warning/10 text-yellow-800',
      'incorporated': 'bg-success/10 text-green-800'
    };
    return colors[status] || 'bg-muted text-foreground';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'high': 'text-destructive',
      'medium': 'text-warning',
      'low': 'text-success'
    };
    return colors[priority] || 'text-muted-foreground';
  };

  return (
    <PageScaffold
      header={
        <div>
          <PageToolbar
            title="Fund Formation & Legal Hub"
            subtitle="Comprehensive fund formation and legal document management"
            tabs={[
              { id: 'overview', label: 'Overview' },
              { id: 'documents', label: 'Documents' },
              { id: 'lpa', label: 'LPA Tracker' },
              { id: 'regulatory', label: 'Regulatory' },
              { id: 'entities', label: 'Legal Entities' },
              { id: 'timeline', label: 'Timeline' }
            ]}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            primaryActions={[
              { key: 'generate-doc', label: 'Generate Document', icon: 'FileText', onClick: () => {} },
              { key: 'new-fund', label: 'New Fund Formation', icon: 'Plus', onClick: () => {} }
            ]}
            secondaryActions={[]}
            rightNode={<QuickActionToolbar context={`fund-formation:${activeTab}`} />}
          />
          <div className="px-4 md:px-6 mt-1">
            <Breadcrumb
              items={[
                { label: 'Dashboard', path: '/dashboard', icon: 'Home' },
                { label: 'Fund Formation & Legal', path: '/fund-formation', active: true }
              ]}
            />
          </div>
        </div>
      }
    >
      {/* Quiet summary band */}
      <div className="px-4 md:px-6 mt-4">
        <div className="surface">
          <div className="rhythm-card">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Active Fund</div>
                <div className="text-2xl font-semibold">{currentFund?.name || '—'}</div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Progress</div>
                <div className="text-2xl font-semibold">{currentFund?.progress ?? 0}%</div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Target Size</div>
                <div className="text-2xl font-semibold">{formatCurrency(currentFund?.targetSize || 0)}</div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Stage</div>
                <div className="text-2xl font-semibold capitalize">{currentFund?.stage || '—'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 mt-6">
        <div className="surface">
          <div className="rhythm-card">
            {/* Fund Selector */}
            <div className="mb-6">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-sm font-medium text-muted-foreground">Active Fund Formation:</div>
                    <select
                      value={selectedFund}
                      onChange={(e) => setSelectedFund(e.target.value)}
                      className="px-3 py-2 border border-border rounded-md text-sm font-medium"
                    >
                      {formationData.funds.map(fund => (
                        <option key={fund.id} value={fund.id}>
                          {fund.name} ({fund.stage})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(currentFund?.status)}>
                      {currentFund?.status?.replace('_', ' ').toUpperCase()}
                    </Badge>
                    <Button size="sm" variant="outline">
                      <Eye className="w-4 h-4 mr-1" />
                      Fund Details
                    </Button>
                  </div>
                </div>
              </div>
            </div>

        {/* Tab Content */}
            {activeTab === 'overview' && (
              <OverviewTab 
            currentFund={currentFund}
            formationData={formationData}
            formatCurrency={formatCurrency}
            getStatusColor={getStatusColor}
            getPriorityColor={getPriorityColor}
          />
        )}
            {activeTab === 'documents' && (
              <DocumentManager 
            documents={formationData.documentation}
            getStatusColor={getStatusColor}
            getPriorityColor={getPriorityColor}
          />
        )}
            {activeTab === 'lpa' && (
              <LPATracker 
            lpaData={formationData.lpaTracking}
            getStatusColor={getStatusColor}
          />
        )}
            {activeTab === 'regulatory' && (
              <RegulatoryFilings 
            regulatoryData={formationData.regulatory}
            getStatusColor={getStatusColor}
          />
        )}
            {activeTab === 'entities' && (
              <LegalEntities 
            entities={formationData.entities}
            getStatusColor={getStatusColor}
          />
        )}
            {activeTab === 'timeline' && (
              <FormationTimeline 
            timeline={formationData.timeline}
            currentFund={currentFund}
            getStatusColor={getStatusColor}
          />
            )}
          </div>
        </div>
      </div>
    </PageScaffold>
  );
};

// Overview Tab Component
const OverviewTab = ({ currentFund, formationData, formatCurrency, getStatusColor, getPriorityColor }) => {
  if (!currentFund) return null;

  const upcomingDeadlines = formationData.regulatory.deadlines
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  const recentActivity = [
    {
      id: 1,
      type: 'document',
      action: 'LPA v3.2 submitted for review',
      timestamp: '2 hours ago',
      user: 'Sarah Johnson'
    },
    {
      id: 2,
      type: 'regulatory',
      action: 'Form ADV filed with SEC',
      timestamp: '1 day ago',
      user: 'Compliance Team'
    },
    {
      id: 3,
      type: 'negotiation',
      action: 'CalPERS side letter terms agreed',
      timestamp: '2 days ago',
      user: 'Michael Chen'
    },
    {
      id: 4,
      type: 'entity',
      action: 'General Partner entity incorporated',
      timestamp: '1 week ago',
      user: 'Legal Team'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Fund Formation Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Fund Formation Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">{currentFund.name}</h3>
                <p className="text-muted-foreground">{currentFund.fundType} • Target: {formatCurrency(currentFund.targetSize)}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">{currentFund.progress}%</div>
                <div className="text-sm text-muted-foreground">Complete</div>
              </div>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${currentFund.progress}%` }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="font-semibold text-foreground">Launch Date</div>
                <div className="text-sm text-muted-foreground">{new Date(currentFund.launchDate).toLocaleDateString()}</div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="font-semibold text-foreground">Target Close</div>
                <div className="text-sm text-muted-foreground">{new Date(currentFund.targetClose).toLocaleDateString()}</div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="font-semibold text-foreground">Jurisdiction</div>
                <div className="text-sm text-muted-foreground">{currentFund.jurisdiction}</div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="font-semibold text-foreground">Legal Counsel</div>
                <div className="text-sm text-muted-foreground">{currentFund.legalCounsel}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics & Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="padding-rhythm-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Documents</p>
                <p className="text-2xl font-bold">{formationData.documentation.fundDocuments.length}</p>
                <p className="text-xs text-muted-foreground">
                  {formationData.documentation.fundDocuments.filter(d => d.status === 'approved').length} approved
                </p>
              </div>
              <FileText className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="padding-rhythm-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Legal Entities</p>
                <p className="text-2xl font-bold">{formationData.entities.length}</p>
                <p className="text-xs text-muted-foreground">
                  {formationData.entities.filter(e => e.status === 'incorporated').length} incorporated
                </p>
              </div>
              <Building className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="padding-rhythm-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Regulatory Filings</p>
                <p className="text-2xl font-bold">{formationData.regulatory.filings.length}</p>
                <p className="text-xs text-muted-foreground">
                  {formationData.regulatory.filings.filter(f => f.status === 'submitted').length} submitted
                </p>
              </div>
              <Shield className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="padding-rhythm-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Negotiations</p>
                <p className="text-2xl font-bold">{formationData.lpaTracking.negotiations.filter(n => n.status === 'active').length}</p>
                <p className="text-xs text-muted-foreground">
                  {formationData.lpaTracking.negotiations.filter(n => n.status === 'resolved').length} resolved
                </p>
              </div>
              <Users className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Deadlines & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Upcoming Deadlines
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingDeadlines.map((deadline, index) => (
                <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div>
                    <div className="font-medium">{deadline.task}</div>
                    <div className="text-sm text-muted-foreground">{deadline.type}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{new Date(deadline.date).toLocaleDateString()}</div>
                    <div className="text-xs text-muted-foreground">
                      {Math.ceil((new Date(deadline.date) - new Date()) / (1000 * 60 * 60 * 24))} days
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivity.map(activity => (
                <div key={activity.id} className="flex items-start gap-3 p-3 border border-border rounded-lg">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <div className="font-medium">{activity.action}</div>
                    <div className="text-sm text-muted-foreground">
                      {activity.user} • {activity.timestamp}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Critical Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Critical Actions Required
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 border border-destructive/20 bg-destructive/5 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-red-900">LPA Key Person Provision</h4>
                <p className="text-sm text-destructive">
                  Key person provision requires finalization before investor presentations begin in April.
                </p>
                <div className="mt-2">
                  <Button size="sm" variant="outline" className="mr-2">
                    Review Terms
                  </Button>
                  <Button size="sm" variant="outline">
                    Schedule Meeting
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 border border-warning/20 bg-warning/5 rounded-lg">
              <Clock className="w-5 h-5 text-warning mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-yellow-900">Form D Filing Deadline</h4>
                <p className="text-sm text-warning">
                  SEC Form D filing due February 20, 2024. Requires completion of LPA terms.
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
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FundFormationHub;
