import React, { useState, useEffect } from 'react';
import { X, Plus, Calendar, Building, AlertTriangle, Info } from 'lucide-react';
import exitReadinessPackService from '../../../services/exitReadinessPackService';
import { EXIT_TYPES, EXIT_STAGES } from '../../../models/ExitReadinessModels';
import { cn } from '../../../utils/cn';

export default function AssessmentCreationModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = useState({
    company_name: '',
    company_id: '',
    exit_type: EXIT_TYPES.STRATEGIC_SALE,
    current_stage: EXIT_STAGES.PREPARATION,
    target_exit_date: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [validationErrors, setValidationErrors] = useState([]);
  const [showGuidance, setShowGuidance] = useState(true);

  // Real-time validation
  useEffect(() => {
    const newErrors = {};
    
    if (form.company_name && form.company_name.trim().length < 2) {
      newErrors.company_name = 'Company name must be at least 2 characters';
    }
    
    if (form.target_exit_date) {
      const targetDate = new Date(form.target_exit_date);
      const minDate = new Date();
      minDate.setMonth(minDate.getMonth() + 3);
      
      if (targetDate < minDate) {
        newErrors.target_exit_date = 'Target exit date must be at least 3 months in the future for regulatory compliance';
      }
    }
    
    setErrors(newErrors);
  }, [form]);

  if (!isOpen) return null;

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    // Clear field-specific errors when user starts typing
    if (errors[key]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  const getExitTypeGuidance = (exitType) => {
    const guidance = {
      [EXIT_TYPES.STRATEGIC_SALE]: {
        timeline: '6-9 months',
        focus: 'Synergies and market position',
        multiple: '8-15x EBITDA'
      },
      [EXIT_TYPES.FINANCIAL_BUYER]: {
        timeline: '4-6 months', 
        focus: 'Cash flow and growth potential',
        multiple: '6-12x EBITDA'
      },
      [EXIT_TYPES.IPO]: {
        timeline: '12-18 months',
        focus: 'Size and growth rate',
        multiple: '12-25x EBITDA'
      }
    };
    return guidance[exitType] || guidance[EXIT_TYPES.STRATEGIC_SALE];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Pre-submission validation
    if (Object.keys(errors).length > 0) {
      return;
    }
    
    setSubmitting(true);
    setValidationErrors([]);
    
    try {
      const res = exitReadinessPackService.createExitAssessment({
        ...form,
        company_id: form.company_id || `comp_${Math.random().toString(36).slice(2,9)}`
      });
      
      if (res.success) {
        onClose?.();
        onSuccess?.();
      } else {
        if (res.code === 'VALIDATION_ERROR' && res.details) {
          setValidationErrors(res.details);
        } else {
          setValidationErrors([{ message: res.userMessage || res.error }]);
        }
      }
    } catch (err) {
      setValidationErrors([{ message: 'An unexpected error occurred. Please try again.' }]);
    } finally {
      setSubmitting(false);
    }
  };

  const exitGuidance = getExitTypeGuidance(form.exit_type);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-xl bg-white dark:bg-gray-800 border border-border dark:border-gray-700 shadow-xl m-4">
        <div className="flex items-center justify-between p-6 border-b border-border dark:border-gray-700">
          <div>
            <h3 className="text-xl font-semibold text-foreground dark:text-white">New Exit Readiness Assessment</h3>
            <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">Create a comprehensive exit preparation framework</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted dark:hover:bg-gray-700 transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Global Validation Errors */}
          {validationErrors.length > 0 && (
            <div className="p-4 rounded-lg bg-destructive/5 dark:bg-red-900/20 border border-destructive/20 dark:border-red-800">
              <div className="flex items-start">
                <AlertTriangle className="w-5 h-5 text-destructive dark:text-red-400 mt-0.5 mr-3 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-medium text-red-800 dark:text-red-400">Please correct the following:</h4>
                  <ul className="mt-2 text-sm text-destructive dark:text-red-300 space-y-1">
                    {validationErrors.map((error, index) => (
                      <li key={index}>{error.message}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Guidance Panel */}
          {showGuidance && (
            <div className="p-4 rounded-lg bg-primary/5 dark:bg-blue-900/20 border border-primary/20 dark:border-blue-800">
              <div className="flex items-start justify-between">
                <div className="flex items-start">
                  <Info className="w-5 h-5 text-primary dark:text-blue-400 mt-0.5 mr-3 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-medium text-blue-800 dark:text-blue-400">Assessment Guidance</h4>
                    <p className="text-sm text-primary dark:text-blue-300 mt-1">
                      This assessment will evaluate your company's readiness across 5 key areas: Financial, Operational, Legal, Commercial, and Management.
                    </p>
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={() => setShowGuidance(false)}
                  className="text-blue-500 hover:text-primary dark:text-blue-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="text"
                    value={form.company_name}
                    onChange={(e) => handleChange('company_name', e.target.value)}
                    placeholder="e.g., TechCorp Solutions"
                    className={cn(
                      "w-full pl-10 pr-3 py-3 rounded-lg border focus:ring-2 focus:ring-indigo-500 transition-colors",
                      errors.company_name 
                        ? "border-red-300 dark:border-red-600 bg-destructive/5 dark:bg-red-900/20" 
                        : "border-border dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    )}
                  />
                  {errors.company_name && (
                    <p className="mt-1 text-sm text-destructive dark:text-red-400">{errors.company_name}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">Exit Type</label>
                <select
                  value={form.exit_type}
                  onChange={(e) => handleChange('exit_type', e.target.value)}
                  className="w-full px-3 py-3 rounded-lg border border-border dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white transition-colors"
                >
                  {Object.values(EXIT_TYPES).map((type) => (
                    <option key={type} value={type}>
                      {type.replace(/_/g,' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">Current Stage</label>
                <select
                  value={form.current_stage}
                  onChange={(e) => handleChange('current_stage', e.target.value)}
                  className="w-full px-3 py-3 rounded-lg border border-border dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white transition-colors"
                >
                  {Object.values(EXIT_STAGES).map((stage) => (
                    <option key={stage} value={stage}>
                      {stage.replace(/_/g,' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">Target Exit Date</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    value={form.target_exit_date}
                    onChange={(e) => handleChange('target_exit_date', e.target.value)}
                    min={new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                    className={cn(
                      "w-full pl-10 pr-3 py-3 rounded-lg border focus:ring-2 focus:ring-indigo-500 transition-colors",
                      errors.target_exit_date 
                        ? "border-red-300 dark:border-red-600 bg-destructive/5 dark:bg-red-900/20" 
                        : "border-border dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    )}
                  />
                  {errors.target_exit_date && (
                    <p className="mt-1 text-sm text-destructive dark:text-red-400">{errors.target_exit_date}</p>
                  )}
                </div>
              </div>

              {/* Exit Type Guidance */}
              <div className="p-4 rounded-lg bg-muted/50 dark:bg-gray-700/50 border border-border dark:border-gray-600">
                <h4 className="text-sm font-medium text-foreground dark:text-gray-100 mb-2">
                  {form.exit_type.replace(/_/g,' ').replace(/\b\w/g, l => l.toUpperCase())} Overview
                </h4>
                <div className="space-y-2 text-sm text-muted-foreground dark:text-gray-400">
                  <div className="flex justify-between">
                    <span>Typical Timeline:</span>
                    <span className="font-medium">{exitGuidance.timeline}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Key Focus:</span>
                    <span className="font-medium">{exitGuidance.focus}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Typical Multiple:</span>
                    <span className="font-medium">{exitGuidance.multiple}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-border dark:border-gray-700">
            <div className="text-sm text-muted-foreground dark:text-gray-400">
              Estimated completion time: 45-60 minutes
            </div>
            <div className="flex items-center gap-3">
              <button 
                type="button" 
                onClick={onClose} 
                className="px-4 py-2 rounded-lg border border-border dark:border-gray-600 text-foreground dark:text-gray-200 hover:bg-muted/50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || Object.keys(errors).length > 0}
                className={cn(
                  "inline-flex items-center px-6 py-2 rounded-lg text-white font-medium transition-all",
                  submitting || Object.keys(errors).length > 0
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg transform hover:-translate-y-0.5"
                )}
              >
                {submitting ? (
                  <>
                    <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Assessment
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
