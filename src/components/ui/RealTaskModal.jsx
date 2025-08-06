import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './Card';
import Button from './Button';
import Input from './Input';
import { Badge } from './Badge';
import { 
  X, 
  CheckSquare, 
  Calendar, 
  Clock, 
  User, 
  Building,
  AlertTriangle,
  AlertCircle,
  Clock as ClockIcon,
  CheckCircle
} from 'lucide-react';
import { taskService } from '../../utils/quickActionsService';
import dealService from '../../utils/dealService';

const RealTaskModal = ({ isOpen, onClose, onTaskCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'normal',
    dueAt: '',
    estimateHours: '',
    linkedDealId: '',
    assigneeId: ''
  });
  const [loading, setLoading] = useState(false);
  const [deals, setDeals] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      loadDeals();
      loadSuggestions();
    }
  }, [isOpen]);

  const loadDeals = async () => {
    try {
      const result = await dealService.getDeals({ limit: 50 });
      if (result.success) {
        setDeals(result.data || []);
      }
    } catch (error) {
      console.error('Error loading deals:', error);
    }
  };

  const loadSuggestions = async () => {
    try {
      const taskSuggestions = await taskService.getTaskSuggestions({
        context: 'dashboard'
      });
      setSuggestions(taskSuggestions);
    } catch (error) {
      console.error('Error loading suggestions:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Task title is required';
    }
    
    if (formData.dueAt && new Date(formData.dueAt) < new Date()) {
      newErrors.dueAt = 'Due date cannot be in the past';
    }
    
    if (formData.estimateHours && (isNaN(formData.estimateHours) || formData.estimateHours <= 0)) {
      newErrors.estimateHours = 'Estimate must be a positive number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setLoading(true);
      
      const taskData = {
        ...formData,
        estimateHours: formData.estimateHours ? parseFloat(formData.estimateHours) : null,
        dueAt: formData.dueAt || null,
        linkedDealId: formData.linkedDealId || null,
        assigneeId: formData.assigneeId || null
      };
      
      const result = await taskService.createTask(taskData);
      
      if (result.success) {
        // Reset form
        setFormData({
          title: '',
          description: '',
          priority: 'normal',
          dueAt: '',
          estimateHours: '',
          linkedDealId: '',
          assigneeId: ''
        });
        setErrors({});
        
        if (onTaskCreated) {
          onTaskCreated(result.task);
        }
        
        onClose();
      } else {
        setErrors({ submit: result.error });
      }
    } catch (error) {
      setErrors({ submit: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setFormData(prev => ({
      ...prev,
      title: suggestion.title,
      priority: suggestion.priority,
      linkedDealId: suggestion.linkedDealId,
      estimateHours: suggestion.estimatedHours?.toString() || ''
    }));
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'text-destructive bg-red-50 dark:bg-red-950/20';
      case 'high': return 'text-orange-600 bg-orange-50 dark:bg-orange-950/20';
      case 'normal': return 'text-primary bg-blue-50 dark:bg-blue-950/20';
      case 'low': return 'text-success bg-green-50 dark:bg-green-950/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-950/20';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'urgent': return <AlertTriangle className="w-4 h-4" />;
      case 'high': return <AlertCircle className="w-4 h-4" />;
      case 'normal': return <ClockIcon className="w-4 h-4" />;
      case 'low': return <CheckCircle className="w-4 h-4" />;
      default: return <ClockIcon className="w-4 h-4" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5" />
              <span>Create New Task</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="overflow-y-auto max-h-[70vh]">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Task Suggestions */}
            {suggestions.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-3">Suggested Tasks</h4>
                <div className="space-y-2">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full text-left p-3 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className={`${getPriorityColor(suggestion.priority)} p-1 rounded`}>
                          {getPriorityIcon(suggestion.priority)}
                        </div>
                        <span className="font-medium">{suggestion.title}</span>
                        <Badge variant="outline" className="text-xs">
                          {suggestion.priority}
                        </Badge>
                      </div>
                      {suggestion.estimatedHours && (
                        <div className="text-sm text-muted-foreground">
                          Estimated: {suggestion.estimatedHours}h
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Task Title */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Task Title *
              </label>
              <Input
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Enter task title..."
                className={errors.title ? 'border-red-500' : ''}
              />
              {errors.title && (
                <p className="text-sm text-destructive mt-1">{errors.title}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Enter task description..."
                rows={3}
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
              />
            </div>

            {/* Priority and Due Date */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => handleInputChange('priority', e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Due Date
                </label>
                <Input
                  type="date"
                  value={formData.dueAt}
                  onChange={(e) => handleInputChange('dueAt', e.target.value)}
                  className={errors.dueAt ? 'border-red-500' : ''}
                />
                {errors.dueAt && (
                  <p className="text-sm text-destructive mt-1">{errors.dueAt}</p>
                )}
              </div>
            </div>

            {/* Estimate and Linked Deal */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Estimate (hours)
                </label>
                <Input
                  type="number"
                  value={formData.estimateHours}
                  onChange={(e) => handleInputChange('estimateHours', e.target.value)}
                  placeholder="e.g., 4"
                  min="0"
                  step="0.5"
                  className={errors.estimateHours ? 'border-red-500' : ''}
                />
                {errors.estimateHours && (
                  <p className="text-sm text-destructive mt-1">{errors.estimateHours}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Linked Deal
                </label>
                <select
                  value={formData.linkedDealId}
                  onChange={(e) => handleInputChange('linkedDealId', e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                >
                  <option value="">No deal linked</option>
                  {deals.map(deal => (
                    <option key={deal.id} value={deal.id}>
                      {deal.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Assignee */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Assignee
              </label>
              <Input
                value={formData.assigneeId}
                onChange={(e) => handleInputChange('assigneeId', e.target.value)}
                placeholder="Enter assignee email or ID..."
              />
            </div>

            {/* Submit Error */}
            {errors.submit && (
              <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-destructive">{errors.submit}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <CheckSquare className="w-4 h-4" />
                    Create Task
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default RealTaskModal; 