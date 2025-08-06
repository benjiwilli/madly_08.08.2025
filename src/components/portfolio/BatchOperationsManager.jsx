import React, { useState, useEffect } from 'react';
import { DataClassificationHeader } from '../security/DataClassificationBadge';
import { auditService } from '../../services/auditService';
import { rbacService } from '../../services/rbacService';
import { 
  CheckSquare, 
  Square, 
  Download, 
  Upload, 
  Archive, 
  Share2, 
  Tag, 
  Users, 
  FileText, 
  Calculator,
  AlertTriangle,
  CheckCircle,
  Clock,
  X,
  Play,
  Pause,
  RotateCcw,
  Eye,
  Edit3,
  Trash2
} from 'lucide-react';

const BATCH_OPERATIONS = {
  status_update: {
    id: 'status_update',
    name: 'Update Status',
    description: 'Update deal status for multiple deals',
    icon: Tag,
    permissions: ['deal.edit'],
    dataClassification: 'confidential'
  },
  bulk_export: {
    id: 'bulk_export',
    name: 'Bulk Export',
    description: 'Export multiple deals to Excel/PDF',
    icon: Download,
    permissions: ['deal.view', 'document.export'],
    dataClassification: 'restricted'
  },
  team_assignment: {
    id: 'team_assignment',
    name: 'Assign Team Members',
    description: 'Add team members to multiple deals',
    icon: Users,
    permissions: ['team.manage'],
    dataClassification: 'secret'
  },
  valuation_refresh: {
    id: 'valuation_refresh',
    name: 'Refresh Valuations',
    description: 'Recalculate valuations with updated market data',
    icon: Calculator,
    permissions: ['valuation.edit'],
    dataClassification: 'restricted'
  },
  archive_deals: {
    id: 'archive_deals',
    name: 'Archive Deals',
    description: 'Archive completed or cancelled deals',
    icon: Archive,
    permissions: ['deal.manage'],
    dataClassification: 'confidential'
  },
  document_generation: {
    id: 'document_generation',
    name: 'Generate Documents',
    description: 'Generate standardized reports for multiple deals',
    icon: FileText,
    permissions: ['document.create'],
    dataClassification: 'restricted'
  }
};

const BatchOperationsManager = ({ 
  selectedDeals = [], 
  allDeals = [], 
  currentUser,
  onSelectionChange,
  onOperationComplete 
}) => {
  const [selectedDealIds, setSelectedDealIds] = useState(new Set(selectedDeals.map(d => d.id)));
  const [availableOperations, setAvailableOperations] = useState([]);
  const [activeOperation, setActiveOperation] = useState(null);
  const [operationProgress, setOperationProgress] = useState(null);
  const [operationResults, setOperationResults] = useState(null);
  const [bulkSelectMode, setBulkSelectMode] = useState(false);
  const [filterCriteria, setFilterCriteria] = useState({});

  useEffect(() => {
    updateAvailableOperations();
  }, [selectedDealIds, currentUser]);

  useEffect(() => {
    onSelectionChange?.(Array.from(selectedDealIds));
  }, [selectedDealIds, onSelectionChange]);

  const updateAvailableOperations = () => {
    const operations = [];
    
    for (const [operationId, operation] of Object.entries(BATCH_OPERATIONS)) {
      // Check if user has required permissions for any selected deal
      const hasPermission = Array.from(selectedDealIds).some(dealId => {
        return operation.permissions.every(permission => {
          const access = rbacService.hasPermission(currentUser.id, dealId, permission);
          return access.granted;
        });
      });

      if (hasPermission) {
        operations.push({
          ...operation,
          eligibleDeals: Array.from(selectedDealIds).filter(dealId => {
            return operation.permissions.every(permission => {
              const access = rbacService.hasPermission(currentUser.id, dealId, permission);
              return access.granted;
            });
          }).length
        });
      }
    }
    
    setAvailableOperations(operations);
  };

  const handleDealSelection = (dealId, selected) => {
    const newSelection = new Set(selectedDealIds);
    if (selected) {
      newSelection.add(dealId);
    } else {
      newSelection.delete(dealId);
    }
    setSelectedDealIds(newSelection);

    // Log selection for audit
    auditService.logUserAction('bulk_selection', {
      dealId,
      selected,
      totalSelected: newSelection.size,
      dataClassification: 'internal'
    });
  };

  const handleSelectAll = () => {
    if (selectedDealIds.size === allDeals.length) {
      setSelectedDealIds(new Set());
    } else {
      setSelectedDealIds(new Set(allDeals.map(deal => deal.id)));
    }
  };

  const handleSelectByFilter = (criteria) => {
    const filteredDeals = allDeals.filter(deal => {
      if (criteria.status && deal.status !== criteria.status) return false;
      if (criteria.sector && deal.sector !== criteria.sector) return false;
      if (criteria.minSize && deal.deal_size_usd < criteria.minSize) return false;
      if (criteria.maxSize && deal.deal_size_usd > criteria.maxSize) return false;
      return true;
    });
    
    setSelectedDealIds(new Set(filteredDeals.map(deal => deal.id)));
    setFilterCriteria(criteria);
  };

  const executeOperation = async (operationId, parameters = {}) => {
    const operation = BATCH_OPERATIONS[operationId];
    if (!operation) return;

    // Log operation start
    auditService.logUserAction('batch_operation_start', {
      operationId,
      dealCount: selectedDealIds.size,
      parameters,
      dataClassification: operation.dataClassification
    });

    setActiveOperation(operationId);
    setOperationProgress({
      total: selectedDealIds.size,
      completed: 0,
      failed: 0,
      status: 'running',
      startTime: new Date().toISOString(),
      results: []
    });

    try {
      const results = await processBatchOperation(operationId, Array.from(selectedDealIds), parameters);
      
      setOperationResults(results);
      setOperationProgress(prev => ({
        ...prev,
        status: 'completed',
        endTime: new Date().toISOString()
      }));

      // Log operation completion
      auditService.logUserAction('batch_operation_complete', {
        operationId,
        dealCount: selectedDealIds.size,
        successCount: results.successful.length,
        failureCount: results.failed.length,
        dataClassification: operation.dataClassification
      });

      onOperationComplete?.(results);

    } catch (error) {
      setOperationProgress(prev => ({
        ...prev,
        status: 'failed',
        error: error.message,
        endTime: new Date().toISOString()
      }));

      // Log operation failure
      auditService.logUserAction('batch_operation_failed', {
        operationId,
        error: error.message,
        dataClassification: operation.dataClassification
      });
    }
  };

  const processBatchOperation = async (operationId, dealIds, parameters) => {
    const results = {
      successful: [],
      failed: [],
      warnings: []
    };

    for (let i = 0; i < dealIds.length; i++) {
      const dealId = dealIds[i];
      
      try {
        setOperationProgress(prev => ({
          ...prev,
          completed: i + 1,
          currentDeal: dealId
        }));

        const result = await executeSingleOperation(operationId, dealId, parameters);
        
        if (result.success) {
          results.successful.push({ dealId, result: result.data });
        } else {
          results.failed.push({ dealId, error: result.error });
        }

        if (result.warnings) {
          results.warnings.push({ dealId, warnings: result.warnings });
        }

        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (error) {
        results.failed.push({ dealId, error: error.message });
      }
    }

    return results;
  };

  const executeSingleOperation = async (operationId, dealId, parameters) => {
    // Mock implementation - in production, these would call actual services
    switch (operationId) {
      case 'status_update':
        return await updateDealStatus(dealId, parameters.newStatus);
      
      case 'bulk_export':
        return await exportDeal(dealId, parameters.format);
      
      case 'team_assignment':
        return await assignTeamMember(dealId, parameters.userId, parameters.roleId);
      
      case 'valuation_refresh':
        return await refreshValuation(dealId);
      
      case 'archive_deals':
        return await archiveDeal(dealId);
      
      case 'document_generation':
        return await generateDocument(dealId, parameters.template);
      
      default:
        throw new Error(`Unknown operation: ${operationId}`);
    }
  };

  // Mock operation implementations
  const updateDealStatus = async (dealId, newStatus) => {
    // Simulate API call
    return { success: true, data: { dealId, oldStatus: 'due_diligence', newStatus } };
  };

  const exportDeal = async (dealId, format) => {
    return { success: true, data: { dealId, format, downloadUrl: `/api/deals/${dealId}/export` } };
  };

  const assignTeamMember = async (dealId, userId, roleId) => {
    const hasPermission = rbacService.hasPermission(currentUser.id, dealId, 'team.manage');
    if (!hasPermission.granted) {
      return { success: false, error: 'Insufficient permissions' };
    }
    
    rbacService.assignDealRole(userId, dealId, roleId, currentUser.id);
    return { success: true, data: { dealId, userId, roleId } };
  };

  const refreshValuation = async (dealId) => {
    return { 
      success: true, 
      data: { dealId, newValuation: 15000000 + Math.random() * 5000000 },
      warnings: ['Market data is 1 day old']
    };
  };

  const archiveDeal = async (dealId) => {
    return { success: true, data: { dealId, archivedAt: new Date().toISOString() } };
  };

  const generateDocument = async (dealId, template) => {
    return { 
      success: true, 
      data: { dealId, template, documentUrl: `/api/deals/${dealId}/documents/generated` }
    };
  };

  const formatOperationResult = (operation, results) => {
    if (!results) return null;

    return (
      <div className="bg-white rounded-lg border p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Operation Results: {operation.name}</h3>
          <button
            onClick={() => setOperationResults(null)}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-success">{results.successful.length}</div>
            <div className="text-sm text-gray-600">Successful</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-destructive">{results.failed.length}</div>
            <div className="text-sm text-gray-600">Failed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{results.warnings.length}</div>
            <div className="text-sm text-gray-600">Warnings</div>
          </div>
        </div>

        {results.failed.length > 0 && (
          <div className="mb-4">
            <h4 className="font-medium text-red-800 mb-2">Failed Operations</h4>
            <div className="space-y-1">
              {results.failed.map((failure, index) => (
                <div key={index} className="text-sm text-red-700 bg-red-50 p-2 rounded">
                  Deal {failure.dealId}: {failure.error}
                </div>
              ))}
            </div>
          </div>
        )}

        {results.warnings.length > 0 && (
          <div>
            <h4 className="font-medium text-yellow-800 mb-2">Warnings</h4>
            <div className="space-y-1">
              {results.warnings.map((warning, index) => (
                <div key={index} className="text-sm text-yellow-700 bg-yellow-50 p-2 rounded">
                  Deal {warning.dealId}: {warning.warnings.join(', ')}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <DataClassificationHeader
        classification="restricted"
        title="Batch Operations Manager"
      >
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">
            {selectedDealIds.size} of {allDeals.length} deals selected
          </span>
          <button
            onClick={() => setBulkSelectMode(!bulkSelectMode)}
            className="px-3 py-1 text-sm border rounded-md hover:bg-gray-50"
          >
            {bulkSelectMode ? 'Exit Bulk Mode' : 'Bulk Select'}
          </button>
        </div>
      </DataClassificationHeader>

      {/* Selection Controls */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-gray-900">Deal Selection</h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleSelectAll}
              className="flex items-center space-x-1 px-3 py-1 text-sm border rounded-md hover:bg-gray-50"
            >
              {selectedDealIds.size === allDeals.length ? <Square className="h-4 w-4" /> : <CheckSquare className="h-4 w-4" />}
              <span>{selectedDealIds.size === allDeals.length ? 'Deselect All' : 'Select All'}</span>
            </button>
          </div>
        </div>

        {/* Quick filters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <button
            onClick={() => handleSelectByFilter({ status: 'due_diligence' })}
            className="px-3 py-2 text-sm border rounded-md hover:bg-gray-50"
          >
            Select DD Stage
          </button>
          <button
            onClick={() => handleSelectByFilter({ sector: 'technology' })}
            className="px-3 py-2 text-sm border rounded-md hover:bg-gray-50"
          >
            Select Tech Deals
          </button>
          <button
            onClick={() => handleSelectByFilter({ minSize: 10000000 })}
            className="px-3 py-2 text-sm border rounded-md hover:bg-gray-50"
          >
            Select $10M+
          </button>
          <button
            onClick={() => setSelectedDealIds(new Set())}
            className="px-3 py-2 text-sm border rounded-md hover:bg-gray-50"
          >
            Clear Selection
          </button>
        </div>

        {/* Deal list with checkboxes */}
        <div className="max-h-64 overflow-y-auto border rounded-md">
          {allDeals.map(deal => (
            <div
              key={deal.id}
              className="flex items-center justify-between p-3 border-b last:border-b-0 hover:bg-gray-50"
            >
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleDealSelection(deal.id, !selectedDealIds.has(deal.id))}
                  className="text-gray-400 hover:text-gray-600"
                >
                  {selectedDealIds.has(deal.id) ? 
                    <CheckSquare className="h-5 w-5 text-primary" /> : 
                    <Square className="h-5 w-5" />
                  }
                </button>
                <div>
                  <p className="font-medium text-gray-900">{deal.name}</p>
                  <p className="text-sm text-gray-600">{deal.target_company}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {deal.deal_size_usd ? `$${(deal.deal_size_usd / 1000000).toFixed(1)}M` : 'TBD'}
                </p>
                <p className="text-xs text-gray-500 capitalize">{deal.status?.replace('_', ' ')}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Available Operations */}
      {selectedDealIds.size > 0 && (
        <div className="bg-white rounded-lg border p-4">
          <h3 className="font-medium text-gray-900 mb-4">Available Operations</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableOperations.map(operation => (
              <div
                key={operation.id}
                className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                onClick={() => executeOperation(operation.id)}
              >
                <div className="flex items-center space-x-3 mb-2">
                  <operation.icon className="h-5 w-5 text-primary" />
                  <h4 className="font-medium text-gray-900">{operation.name}</h4>
                </div>
                <p className="text-sm text-gray-600 mb-3">{operation.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-success">
                    {operation.eligibleDeals} eligible deals
                  </span>
                  <Play className="h-4 w-4 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Operation Progress */}
      {operationProgress && (
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-900">Operation Progress</h3>
            <div className="flex items-center space-x-2">
              {operationProgress.status === 'running' && <Clock className="h-5 w-5 text-blue-500 animate-spin" />}
              {operationProgress.status === 'completed' && <CheckCircle className="h-5 w-5 text-green-500" />}
              {operationProgress.status === 'failed' && <AlertTriangle className="h-5 w-5 text-red-500" />}
              <span className="text-sm text-gray-600 capitalize">{operationProgress.status}</span>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Progress: {operationProgress.completed} / {operationProgress.total}</span>
              <span>{Math.round((operationProgress.completed / operationProgress.total) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${(operationProgress.completed / operationProgress.total) * 100}%` }}
              />
            </div>
          </div>

          {operationProgress.currentDeal && (
            <p className="text-sm text-gray-600">
              Processing deal: {operationProgress.currentDeal}
            </p>
          )}

          {operationProgress.error && (
            <div className="text-sm text-destructive bg-red-50 p-3 rounded">
              Error: {operationProgress.error}
            </div>
          )}
        </div>
      )}

      {/* Operation Results */}
      {operationResults && formatOperationResult(BATCH_OPERATIONS[activeOperation], operationResults)}
    </div>
  );
};

export default BatchOperationsManager;