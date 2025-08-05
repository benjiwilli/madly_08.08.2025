import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import PageScaffold from '../../components/layout/PageScaffold';
import Toolbar from '../../components/layout/Toolbar';
import InvestmentMemoBuilder from '../../components/ic/InvestmentMemoBuilder';
import ApprovalWorkflow from '../../components/ic/ApprovalWorkflow';
import ICDashboard from '../../components/ic/ICDashboard';
import ValuationIntegration from '../../components/ic/ValuationIntegration';
import { 
  Users, 
  FileText, 
  CheckCircle2, 
  BarChart3,
  Plus,
  ArrowLeft,
  Settings,
  Download
} from 'lucide-react';

export default function ICPackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [selectedMemo, setSelectedMemo] = useState(null);
  const [valuationData, setValuationData] = useState(null);

  // Mock user for demo
  const currentUser = {
    id: 1,
    full_name: 'John Smith',
    email: 'john.smith@fund.com',
    role: 'partner'
  };

  useEffect(() => {
    // Check URL parameters for direct navigation
    const dealId = searchParams.get('deal');
    const tab = searchParams.get('tab');
    
    if (dealId) {
      loadDealData(dealId);
    }
    
    if (tab && ['dashboard', 'memo', 'workflow'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const loadDealData = async (dealId) => {
    // Mock loading deal data
    const mockDeal = {
      id: dealId,
      name: 'TechCorp Acquisition',
      company: 'TechCorp Inc.',
      deal_size_usd: 150000000,
      sector: 'technology',
      status: 'due_diligence',
      created_at: '2024-08-01'
    };

    // Mock valuation data from valuation workbench
    const mockValuation = {
      enterprise_value: 150000000,
      equity_value: 120000000,
      ebitda_multiple: 12.5,
      target_irr: 25.0,
      revenue_cagr: 15.2,
      ebitda_margin: 18.5
    };

    setSelectedDeal(mockDeal);
    setValuationData(mockValuation);
  };

  const handleDealSelect = (deal) => {
    setSelectedDeal(deal);
    setActiveTab('memo');
    navigate(`/ic-pack?deal=${deal.id}&tab=memo`);
  };

  const handleValuationSelect = (valuationData) => {
    console.log('Valuation selected:', valuationData);
    setValuationData(valuationData.results);
  };

  const handleCreateNewValuation = () => {
    navigate(`/deal-valuation-workbench?deal=${selectedDeal?.id}`);
  };

  const handleMemoSave = async (memoData) => {
    console.log('Saving memo:', memoData);
    // Implementation would save to backend
    setSelectedMemo(memoData);
  };

  const handleMemoSubmit = async (memoData) => {
    console.log('Submitting memo for approval:', memoData);
    // Implementation would submit to approval workflow
    setActiveTab('workflow');
    setSelectedMemo(memoData);
  };

  const handleStageChange = async (newStage, memoData) => {
    console.log('Stage changed to:', newStage, memoData);
    // Implementation would update memo stage
    setSelectedMemo(memoData);
  };

  const handleApprovalUpdate = async (workflowData) => {
    console.log('Approval workflow updated:', workflowData);
    // Implementation would update approval status
  };

  const handleWorkflowComplete = async (workflowData) => {
    console.log('Workflow completed:', workflowData);
    // Implementation would handle completion (notifications, audit trail, etc.)
    if (workflowData.stage === 'approved') {
      // Could navigate to closing checklist or integration planning
      console.log('Deal approved - ready for next steps');
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <ICDashboard 
            onDealSelect={handleDealSelect}
            currentUser={currentUser}
          />
        );

      case 'memo':
        if (!selectedDeal) {
          return (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground">
                  <FileText className="w-12 h-12 mx-auto mb-4" />
                  <p>Select a deal from the dashboard to create an investment memo</p>
                  <Button 
                    className="mt-4" 
                    onClick={() => setActiveTab('dashboard')}
                  >
                    Go to Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        }

        return (
          <div className="space-y-6">
            {/* Valuation Integration */}
            <ValuationIntegration
              dealId={selectedDeal.id}
              onValuationSelect={handleValuationSelect}
              onCreateNewValuation={handleCreateNewValuation}
              readonly={false}
            />
            
            {/* Investment Memo Builder */}
            <InvestmentMemoBuilder
              dealId={selectedDeal.id}
              existingMemo={selectedMemo}
              stage={selectedMemo?.stage || 'screening'}
              onSave={handleMemoSave}
              onSubmit={handleMemoSubmit}
              onStageChange={handleStageChange}
              readonly={false}
              valuationData={valuationData}
              currentUser={currentUser}
            />
          </div>
        );

      case 'workflow':
        if (!selectedMemo) {
          return (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4" />
                  <p>Create and submit an investment memo to start the approval workflow</p>
                  <Button 
                    className="mt-4" 
                    onClick={() => setActiveTab('memo')}
                  >
                    Create Memo
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        }

        return (
          <ApprovalWorkflow
            memoId={selectedMemo.id}
            dealData={selectedDeal}
            approvalData={selectedMemo.approval_workflow}
            onApprovalUpdate={handleApprovalUpdate}
            onWorkflowComplete={handleWorkflowComplete}
            currentUser={currentUser}
            readonly={false}
          />
        );

      default:
        return null;
    }
  };

  return (
    <PageScaffold
      header={
        <Toolbar>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {selectedDeal && activeTab !== 'dashboard' && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setActiveTab('dashboard');
                    setSelectedDeal(null);
                    setSelectedMemo(null);
                    navigate('/ic-pack');
                  }}
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Back
                </Button>
              )}
              <div>
                <h2 className="h2 flex items-center gap-2">
                  <Users className="w-6 h-6" />
                  IC Pack & Approvals
                  {selectedDeal && (
                    <>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-lg">{selectedDeal.name}</span>
                    </>
                  )}
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {activeTab === 'dashboard' && 'Investment Committee dashboard and decision tracking'}
                  {activeTab === 'memo' && 'Build investment memos with stage-gate approvals'}
                  {activeTab === 'workflow' && 'Manage approval workflows and e-signatures'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {selectedDeal && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>${(selectedDeal.deal_size_usd / 1000000).toFixed(0)}M</span>
                  <span>•</span>
                  <span>{selectedDeal.company}</span>
                </div>
              )}
              <div className="flex gap-2">
                <Button size="sm" variant="outline">
                  <Download className="w-4 h-4 mr-1" />
                  Export
                </Button>
                <Button size="sm" variant="outline">
                  <Settings className="w-4 h-4 mr-1" />
                  Settings
                </Button>
                {activeTab === 'dashboard' && (
                  <Button 
                    size="sm"
                    onClick={() => navigate('/deal-intake-wizard')}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    New Deal
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Toolbar>
      }
    >
      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="flex space-x-4 border-b">
          <button
            className={`px-4 py-2 font-medium text-sm transition-colors flex items-center gap-2 ${
              activeTab === 'dashboard'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setActiveTab('dashboard')}
          >
            <BarChart3 className="w-4 h-4" />
            Dashboard
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm transition-colors flex items-center gap-2 ${
              activeTab === 'memo'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setActiveTab('memo')}
          >
            <FileText className="w-4 h-4" />
            Investment Memo
            {selectedMemo && (
              <Badge variant="outline" className="ml-1">
                {selectedMemo.stage?.replace('_', ' ').toUpperCase()}
              </Badge>
            )}
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm transition-colors flex items-center gap-2 ${
              activeTab === 'workflow'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setActiveTab('workflow')}
          >
            <CheckCircle2 className="w-4 h-4" />
            Approval Workflow
            {selectedMemo?.approval_workflow && (
              <Badge variant="outline" className="ml-1">
                {selectedMemo.approval_workflow.stage?.replace('_', ' ').toUpperCase()}
              </Badge>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      {renderContent()}
    </PageScaffold>
  );
}