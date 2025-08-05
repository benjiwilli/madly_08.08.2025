import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';
import { Badge } from '../ui/Badge';
import Icon from '../AppIcon';
import Modal from '../ui/Modal';
import { supabase } from '../../utils/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Calendar,
  Clock,
  Mail,
  Play,
  Pause,
  Trash2,
  Edit,
  Plus,
  Send,
  AlertCircle,
  CheckCircle,
  X,
  Settings,
  Users,
  FileText,
  RefreshCw
} from 'lucide-react';

const ScheduledReportsManager = () => {
  const { user } = useAuth();
  const [scheduledReports, setScheduledReports] = useState([]);
  const [customReports, setCustomReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [scheduleToDelete, setScheduleToDelete] = useState(null);
  const [newSchedule, setNewSchedule] = useState({
    report_id: '',
    schedule_name: '',
    cron_expression: '0 9 * * MON', // Default: Monday 9 AM
    recipient_emails: [''],
    output_format: 'pdf',
    is_active: true
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);

      // Load scheduled reports
      const { data: schedules, error: schedulesError } = await supabase
        .from('scheduled_reports')
        .select(`
          *,
          report:custom_reports(name, description, report_type)
        `)
        .eq('created_by', user.id)
        .order('created_at', { ascending: false });

      if (schedulesError) throw schedulesError;

      // Load custom reports for dropdown
      const { data: reports, error: reportsError } = await supabase
        .from('custom_reports')
        .select('id, name, description, report_type')
        .or(`created_by.eq.${user.id},is_public.eq.true`)
        .order('name');

      if (reportsError) throw reportsError;

      setScheduledReports(schedules || []);
      setCustomReports(reports || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const schedulePresets = [
    { label: 'Daily at 9 AM', value: '0 9 * * *' },
    { label: 'Weekdays at 9 AM', value: '0 9 * * 1-5' },
    { label: 'Weekly (Monday 9 AM)', value: '0 9 * * MON' },
    { label: 'Monthly (1st at 9 AM)', value: '0 9 1 * *' },
    { label: 'Quarterly (1st at 9 AM)', value: '0 9 1 */3 *' },
    { label: 'Custom', value: 'custom' }
  ];

  const formatOptions = [
    { value: 'pdf', label: 'PDF Document' },
    { value: 'excel', label: 'Excel Spreadsheet' },
    { value: 'csv', label: 'CSV File' }
  ];

  const handleCreateSchedule = async () => {
    try {
      const { data, error } = await supabase
        .from('scheduled_reports')
        .insert({
          ...newSchedule,
          created_by: user.id,
          next_run_at: calculateNextRun(newSchedule.cron_expression)
        })
        .select();

      if (error) throw error;

      await loadData();
      setShowCreateModal(false);
      resetNewSchedule();
    } catch (error) {
      console.error('Error creating schedule:', error);
      alert('Error creating scheduled report');
    }
  };

  const handleUpdateSchedule = async (scheduleId, updates) => {
    try {
      const { error } = await supabase
        .from('scheduled_reports')
        .update({
          ...updates,
          next_run_at: updates.cron_expression 
            ? calculateNextRun(updates.cron_expression)
            : undefined
        })
        .eq('id', scheduleId);

      if (error) throw error;
      await loadData();
    } catch (error) {
      console.error('Error updating schedule:', error);
      alert('Error updating scheduled report');
    }
  };

  const handleDeleteSchedule = async (scheduleId) => {
    const schedule = scheduledReports.find(s => s.id === scheduleId);
    setScheduleToDelete(schedule);
    setShowDeleteModal(true);
  };

  const confirmDeleteSchedule = async () => {
    if (!scheduleToDelete) return;

    try {
      const { error } = await supabase
        .from('scheduled_reports')
        .delete()
        .eq('id', scheduleToDelete.id);

      if (error) throw error;
      await loadData();
      setShowDeleteModal(false);
      setScheduleToDelete(null);
    } catch (error) {
      console.error('Error deleting schedule:', error);
      alert('Error deleting scheduled report');
    }
  };

  const handleToggleActive = async (schedule) => {
    await handleUpdateSchedule(schedule.id, { is_active: !schedule.is_active });
  };

  const handleRunNow = async (schedule) => {
    try {
      // In production, this would trigger the report generation
      alert(`Running report "${schedule.schedule_name}" now...`);
      
      // Update last run time
      await handleUpdateSchedule(schedule.id, { 
        last_run_at: new Date().toISOString(),
        run_count: (schedule.run_count || 0) + 1
      });
    } catch (error) {
      console.error('Error running report:', error);
      alert('Error running report');
    }
  };

  const calculateNextRun = (cronExpression) => {
    // Simplified next run calculation - in production, use a proper cron parser
    const now = new Date();
    const nextRun = new Date(now);
    
    // For demonstration, just add 24 hours
    nextRun.setHours(nextRun.getHours() + 24);
    
    return nextRun.toISOString();
  };

  const resetNewSchedule = () => {
    setNewSchedule({
      report_id: '',
      schedule_name: '',
      cron_expression: '0 9 * * MON',
      recipient_emails: [''],
      output_format: 'pdf',
      is_active: true
    });
  };

  const addRecipientEmail = () => {
    setNewSchedule(prev => ({
      ...prev,
      recipient_emails: [...prev.recipient_emails, '']
    }));
  };

  const updateRecipientEmail = (index, email) => {
    setNewSchedule(prev => ({
      ...prev,
      recipient_emails: prev.recipient_emails.map((e, i) => i === index ? email : e)
    }));
  };

  const removeRecipientEmail = (index) => {
    setNewSchedule(prev => ({
      ...prev,
      recipient_emails: prev.recipient_emails.filter((_, i) => i !== index)
    }));
  };

  const formatScheduleFrequency = (cronExpression) => {
    const preset = schedulePresets.find(p => p.value === cronExpression);
    return preset ? preset.label : 'Custom schedule';
  };

  const getStatusBadge = (schedule) => {
    if (!schedule.is_active) {
      return <Badge variant="secondary">Inactive</Badge>;
    }
    
    if (schedule.last_error) {
      return <Badge variant="destructive">Error</Badge>;
    }
    
    return <Badge variant="default">Active</Badge>;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Icon name="Loader2" className="w-6 h-6 animate-spin mr-2" />
        <span>Loading scheduled reports...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Scheduled Reports</h1>
          <p className="text-gray-600 mt-1">Automate report generation and delivery</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={loadData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Schedule Report
          </Button>
        </div>
      </div>

      {/* Scheduled Reports List */}
      {scheduledReports.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No scheduled reports</h3>
            <p className="text-gray-600 mb-4">
              Set up automatic report generation and delivery to stay informed.
            </p>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Schedule Your First Report
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {scheduledReports.map((schedule) => (
            <Card key={schedule.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-medium">{schedule.schedule_name}</h3>
                      {getStatusBadge(schedule)}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-2">
                        <FileText className="w-4 h-4" />
                        <span>{schedule.report?.name || 'Unknown Report'}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4" />
                        <span>{formatScheduleFrequency(schedule.cron_expression)}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4" />
                        <span>{schedule.recipient_emails?.length || 0} recipient(s)</span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Settings className="w-4 h-4" />
                        <span>{schedule.output_format?.toUpperCase()}</span>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500">
                      <div>
                        <span className="font-medium">Last Run:</span>{' '}
                        {schedule.last_run_at 
                          ? new Date(schedule.last_run_at).toLocaleString()
                          : 'Never'
                        }
                      </div>
                      <div>
                        <span className="font-medium">Next Run:</span>{' '}
                        {schedule.next_run_at 
                          ? new Date(schedule.next_run_at).toLocaleString()
                          : 'Not scheduled'
                        }
                      </div>
                      <div>
                        <span className="font-medium">Run Count:</span>{' '}
                        {schedule.run_count || 0}
                      </div>
                    </div>

                    {schedule.last_error && (
                      <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="w-4 h-4" />
                          <span className="font-medium">Last Error:</span>
                        </div>
                        <p className="mt-1">{schedule.last_error}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRunNow(schedule)}
                      disabled={!schedule.is_active}
                    >
                      <Play className="w-4 h-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleActive(schedule)}
                    >
                      {schedule.is_active ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingSchedule(schedule)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteSchedule(schedule.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {(showCreateModal || editingSchedule) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>
                  {editingSchedule ? 'Edit Scheduled Report' : 'Create Scheduled Report'}
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingSchedule(null);
                    resetNewSchedule();
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Schedule Name */}
              <div>
                <label className="block text-sm font-medium mb-2">Schedule Name</label>
                <input
                  type="text"
                  value={newSchedule.schedule_name}
                  onChange={(e) => setNewSchedule(prev => ({ ...prev, schedule_name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="e.g., Weekly Deal Summary"
                />
              </div>

              {/* Report Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">Report to Schedule</label>
                <select
                  value={newSchedule.report_id}
                  onChange={(e) => setNewSchedule(prev => ({ ...prev, report_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Select a report...</option>
                  {customReports.map((report) => (
                    <option key={report.id} value={report.id}>
                      {report.name} ({report.report_type?.replace('_', ' ')})
                    </option>
                  ))}
                </select>
              </div>

              {/* Schedule Frequency */}
              <div>
                <label className="block text-sm font-medium mb-2">Frequency</label>
                <select
                  value={newSchedule.cron_expression}
                  onChange={(e) => setNewSchedule(prev => ({ ...prev, cron_expression: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  {schedulePresets.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Output Format */}
              <div>
                <label className="block text-sm font-medium mb-2">Output Format</label>
                <select
                  value={newSchedule.output_format}
                  onChange={(e) => setNewSchedule(prev => ({ ...prev, output_format: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  {formatOptions.map((format) => (
                    <option key={format.value} value={format.value}>
                      {format.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Recipients */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium">Recipients</label>
                  <Button variant="outline" size="sm" onClick={addRecipientEmail}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add
                  </Button>
                </div>
                
                <div className="space-y-2">
                  {newSchedule.recipient_emails.map((email, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => updateRecipientEmail(index, e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                        placeholder="recipient@company.com"
                      />
                      {newSchedule.recipient_emails.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeRecipientEmail(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newSchedule.is_active}
                    onChange={(e) => setNewSchedule(prev => ({ ...prev, is_active: e.target.checked }))}
                  />
                  <span className="text-sm">Active</span>
                </label>

                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setShowCreateModal(false);
                      setEditingSchedule(null);
                      resetNewSchedule();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleCreateSchedule}
                    disabled={!newSchedule.schedule_name || !newSchedule.report_id || newSchedule.recipient_emails.some(e => !e)}
                  >
                    {editingSchedule ? 'Update' : 'Create'} Schedule
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setScheduleToDelete(null);
        }}
        title="Delete Scheduled Report"
      >
        <div className="space-y-4">
          <p>
            Are you sure you want to delete "{scheduleToDelete?.schedule_name}"? This action cannot be undone.
          </p>
          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteModal(false);
                setScheduleToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteSchedule}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ScheduledReportsManager;