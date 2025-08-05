import React, { useState, useEffect } from 'react';
import { useSessionSecurity } from '../../hooks/useSessionSecurity';
import SessionTimeoutModal from '../security/SessionTimeoutModal';
import DataClassificationBadge, { DataClassificationHeader } from '../security/DataClassificationBadge';
import { auditService } from '../../services/auditService';
import { 
  Building, 
  FileText, 
  BarChart3, 
  CheckCircle2,
  Clock,
  Users,
  AlertTriangle,
  ArrowRight,
  Play,
  Pause,
  Settings,
  Save,
  Share2
} from 'lucide-react';

const DEAL_STAGES = {
  origination: {
    id: 'origination',
    title: 'Deal Origination',
    description: 'Initial deal identification and basic information',
    classification: 'confidential',
    requiredFields: ['name', 'target_company', 'sector'],
    tasks: [
      { id: 'basic_info', title: 'Basic Deal Information', required: true },
      { id: 'initial_screening', title: 'Initial Screening', required: false },
      { id: 'market_research', title: 'Market Research', required: false }
    ]
  },
  evaluation: {
    id: 'evaluation',
    title: 'Initial Evaluation',
    description: 'Preliminary financial and strategic assessment',
    classification: 'restricted',
    requiredFields: ['deal_size_usd', 'expected_irr'],
    tasks: [
      { id: 'financial_upload', title: 'Financial Data Upload', required: true },
      { id: 'ai_analysis', title: 'AI Analysis', required: false },
      { id: 'preliminary_valuation', title: 'Preliminary Valuation', required: false }
    ]
  },
  due_diligence: {
    id: 'due_diligence',
    title: 'Due Diligence',
    description: 'Comprehensive analysis and validation',
    classification: 'secret',
    requiredFields: ['data_room_access', 'dd_team'],
    tasks: [
      { id: 'data_mapping', title: 'Data Mapping & Validation', required: true },
      { id: 'risk_assessment', title: 'Risk Assessment', required: true },
      { id: 'legal_review', title: 'Legal Review', required: false },
      { id: 'commercial_dd', title: 'Commercial Due Diligence', required: false }
    ]
  },
  negotiation: {
    id: 'negotiation',
    title: 'Negotiation & Structuring',
    description: 'Deal structure and terms negotiation',
    classification: 'secret',
    requiredFields: ['initial_offer', 'deal_structure'],
    tasks: [
      { id: 'term_sheet', title: 'Term Sheet Preparation', required: true },
      { id: 'valuation_model', title: 'Final Valuation Model', required: true },
      { id: 'negotiation_strategy', title: 'Negotiation Strategy', required: false }
    ]
  },
  execution: {
    id: 'execution',
    title: 'Execution & Closing',
    description: 'Final documentation and closing',
    classification: 'secret',
    requiredFields: ['closing_date', 'funding_sources'],
    tasks: [
      { id: 'final_docs', title: 'Final Documentation', required: true },
      { id: 'funding_confirmation', title: 'Funding Confirmation', required: true },
      { id: 'closing_prep', title: 'Closing Preparation', required: false }
    ]
  },
  post_close: {
    id: 'post_close',
    title: 'Post-Close Integration',
    description: 'Integration planning and execution',
    classification: 'restricted',
    requiredFields: ['integration_plan'],
    tasks: [
      { id: 'integration_planning', title: 'Integration Planning', required: true },
      { id: 'monitoring_setup', title: 'Monitoring Setup', required: false },
      { id: 'reporting_framework', title: 'Reporting Framework', required: false }
    ]
  }
};

const NonLinearDealFlow = ({ dealData, onDealDataChange, onStageChange, currentUser }) => {
  const [activeStage, setActiveStage] = useState(dealData?.current_stage || 'origination');
  const [completedTasks, setCompletedTasks] = useState(dealData?.completed_tasks || {});
  const [availableStages, setAvailableStages] = useState(['origination']);
  const [workflowMode, setWorkflowMode] = useState('flexible'); // 'strict' or 'flexible'
  const [collaborators, setCollaborators] = useState(dealData?.collaborators || []);
  
  // Security hooks
  const { showTimeoutWarning, timeRemaining, isSessionExpired, extendSession } = useSessionSecurity();

  useEffect(() => {
    // Set deal context for audit logging
    auditService.setDealContext(dealData?.id, dealData?.name);
    auditService.setUser(currentUser?.id, currentUser?.role);
    
    // Log workflow access
    auditService.logUserAction('workflow_access', {
      workflowStage: activeStage,
      dealId: dealData?.id,
      dataClassification: DEAL_STAGES[activeStage]?.classification
    });
  }, [activeStage, dealData?.id, currentUser]);

  useEffect(() => {
    updateAvailableStages();
  }, [completedTasks, workflowMode]);

  const updateAvailableStages = () => {
    if (workflowMode === 'flexible') {
      // In flexible mode, allow access to most stages with basic prerequisites
      const available = ['origination'];
      
      // Can access evaluation if basic info is complete
      if (isTaskCompleted('origination', 'basic_info')) {
        available.push('evaluation');
      }
      
      // Can access due diligence if financial data is uploaded
      if (isTaskCompleted('evaluation', 'financial_upload')) {
        available.push('due_diligence');
      }
      
      // Can access negotiation if initial evaluation is done
      if (isTaskCompleted('evaluation', 'ai_analysis') || isTaskCompleted('due_diligence', 'data_mapping')) {
        available.push('negotiation');
      }
      
      // Can access execution if key DD tasks are complete
      if (isTaskCompleted('due_diligence', 'risk_assessment')) {
        available.push('execution');
      }
      
      // Can access post-close if deal is signed
      if (isTaskCompleted('execution', 'final_docs')) {
        available.push('post_close');
      }
      
      setAvailableStages(available);
    } else {
      // Strict mode requires sequential completion
      const available = ['origination'];
      const stages = Object.keys(DEAL_STAGES);
      
      for (let i = 0; i < stages.length - 1; i++) {
        const stage = stages[i];
        const requiredTasks = DEAL_STAGES[stage].tasks.filter(t => t.required);
        const allRequired = requiredTasks.every(task => isTaskCompleted(stage, task.id));
        
        if (allRequired) {
          available.push(stages[i + 1]);
        } else {
          break;
        }
      }
      
      setAvailableStages(available);
    }
  };

  const isTaskCompleted = (stageId, taskId) => {
    return completedTasks[stageId]?.[taskId] === true;
  };

  const isStageCompleted = (stageId) => {
    const stage = DEAL_STAGES[stageId];
    const requiredTasks = stage.tasks.filter(t => t.required);
    return requiredTasks.every(task => isTaskCompleted(stageId, task.id));
  };

  const canAccessStage = (stageId) => {
    return availableStages.includes(stageId);
  };

  const handleStageChange = (stageId) => {
    if (!canAccessStage(stageId)) {
      return;
    }
    
    // Log stage change
    auditService.logUserAction('stage_change', {
      previousStage: activeStage,
      newStage: stageId,
      dealId: dealData?.id,
      workflowStage: stageId,
      dataClassification: DEAL_STAGES[stageId]?.classification
    });
    
    setActiveStage(stageId);
    onStageChange?.(stageId);
  };

  const handleTaskToggle = (stageId, taskId, completed) => {
    const newCompletedTasks = {
      ...completedTasks,
      [stageId]: {
        ...completedTasks[stageId],
        [taskId]: completed
      }
    };
    
    setCompletedTasks(newCompletedTasks);
    
    // Log task completion
    auditService.logUserAction(completed ? 'task_complete' : 'task_incomplete', {
      taskId,
      stageId,
      dealId: dealData?.id,
      workflowStage: stageId,
      dataClassification: DEAL_STAGES[stageId]?.classification
    });
    
    // Update deal data
    onDealDataChange?.({
      ...dealData,
      current_stage: activeStage,
      completed_tasks: newCompletedTasks
    });
  };

  const getStageProgress = (stageId) => {
    const stage = DEAL_STAGES[stageId];
    const totalTasks = stage.tasks.length;
    const completedCount = stage.tasks.filter(task => isTaskCompleted(stageId, task.id)).length;
    return { completed: completedCount, total: totalTasks, percentage: (completedCount / totalTasks) * 100 };
  };

  const handleSaveDeal = async () => {
    try {
      auditService.logUserAction('deal_save', {
        dealId: dealData?.id,
        workflowStage: activeStage,
        dataClassification: 'restricted'
      });
      
      // Implement save logic here
      console.log('Saving deal...', dealData);
    } catch (error) {
      console.error('Failed to save deal:', error);
    }
  };

  if (isSessionExpired) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Session Expired</h3>
          <p className="text-gray-600">Please log in again to continue working on this deal.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Session timeout modal */}
      <SessionTimeoutModal
        isOpen={showTimeoutWarning}
        timeRemaining={timeRemaining}
        onExtend={extendSession}
        onLogout={() => window.location.href = '/login'}
      />

      {/* Deal header with classification */}
      <DataClassificationHeader 
        classification={DEAL_STAGES[activeStage]?.classification}
        title={`${dealData?.name || 'New Deal'} - ${DEAL_STAGES[activeStage]?.title}`}
      >
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setWorkflowMode(workflowMode === 'strict' ? 'flexible' : 'strict')}
            className="flex items-center space-x-1 px-3 py-1 text-sm border rounded-md hover:bg-gray-50"
          >
            <Settings className="h-4 w-4" />
            <span>{workflowMode === 'strict' ? 'Strict Mode' : 'Flexible Mode'}</span>
          </button>
          
          <button
            onClick={handleSaveDeal}
            className="flex items-center space-x-1 px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Save className="h-4 w-4" />
            <span>Save</span>
          </button>
        </div>
      </DataClassificationHeader>

      {/* Stage navigation */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-4 border-b">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Deal Workflow Stages</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.values(DEAL_STAGES).map((stage) => {
              const progress = getStageProgress(stage.id);
              const isActive = activeStage === stage.id;
              const isAccessible = canAccessStage(stage.id);
              const isCompleted = isStageCompleted(stage.id);
              
              return (
                <div
                  key={stage.id}
                  className={`
                    relative p-4 rounded-lg border-2 cursor-pointer transition-all
                    ${isActive 
                      ? 'border-blue-500 bg-blue-50' 
                      : isAccessible 
                        ? 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        : 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-60'
                    }
                  `}
                  onClick={() => isAccessible && handleStageChange(stage.id)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-1">
                      {isCompleted && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                      {isActive && <Play className="h-4 w-4 text-blue-500" />}
                      {!isAccessible && <Clock className="h-4 w-4 text-gray-400" />}
                    </div>
                    <DataClassificationBadge 
                      classification={stage.classification} 
                      size="xs" 
                      showIcon={false}
                    />
                  </div>
                  
                  <h4 className="font-medium text-sm text-gray-900 mb-1">
                    {stage.title}
                  </h4>
                  
                  <p className="text-xs text-gray-600 mb-3">
                    {stage.description}
                  </p>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>Progress</span>
                      <span>{progress.completed}/{progress.total}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-blue-600 h-1.5 rounded-full transition-all"
                        style={{ width: `${progress.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active stage details */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                {DEAL_STAGES[activeStage]?.title}
              </h3>
              <p className="text-gray-600">
                {DEAL_STAGES[activeStage]?.description}
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Stage Progress: {getStageProgress(activeStage).completed}/{getStageProgress(activeStage).total}
              </div>
            </div>
          </div>

          {/* Tasks for current stage */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Stage Tasks</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DEAL_STAGES[activeStage]?.tasks.map((task) => {
                const isCompleted = isTaskCompleted(activeStage, task.id);
                
                return (
                  <div
                    key={task.id}
                    className={`
                      p-4 rounded-lg border-2 transition-all
                      ${isCompleted 
                        ? 'border-green-200 bg-green-50' 
                        : 'border-gray-200 bg-white hover:border-gray-300'
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handleTaskToggle(activeStage, task.id, !isCompleted)}
                          className={`
                            w-5 h-5 rounded border-2 flex items-center justify-center
                            ${isCompleted 
                              ? 'border-green-500 bg-green-500' 
                              : 'border-gray-300 hover:border-green-400'
                            }
                          `}
                        >
                          {isCompleted && <CheckCircle2 className="h-3 w-3 text-white" />}
                        </button>
                        
                        <div>
                          <h5 className="font-medium text-gray-900">
                            {task.title}
                            {task.required && <span className="text-red-500 ml-1">*</span>}
                          </h5>
                        </div>
                      </div>
                      
                      <ArrowRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Collaboration section */}
          <div className="mt-8 border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-gray-900 flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Collaborators
              </h4>
              
              <button className="flex items-center space-x-1 px-3 py-1 text-sm border rounded-md hover:bg-gray-50">
                <Share2 className="h-4 w-4" />
                <span>Share Stage</span>
              </button>
            </div>
            
            <div className="flex items-center space-x-2">
              {collaborators.map((collaborator, index) => (
                <div key={index} className="flex items-center space-x-1 px-2 py-1 bg-gray-100 rounded-md">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-xs text-white font-medium">
                      {collaborator.name?.charAt(0)}
                    </span>
                  </div>
                  <span className="text-sm text-gray-700">{collaborator.name}</span>
                </div>
              ))}
              
              <button className="w-8 h-8 border-2 border-dashed border-gray-300 rounded-full flex items-center justify-center text-gray-400 hover:border-gray-400">
                +
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NonLinearDealFlow;