import React, { useState } from 'react';
import Modal from './Modal';
import Button from './Button';
import Select from './Select';
import Input from './Input';
import { Calendar, Users, AlertCircle } from 'lucide-react';

/**
 * Schedule Meeting Modal - Phase 2 Implementation
 * Replaces the prompt-based meeting scheduling with accessible modal UI
 */
const ScheduleMeetingModal = ({ 
  isOpen, 
  onClose, 
  onSchedule,
  meetingTypes = ['1:1', 'Team Review', 'Client Call', 'Due Diligence'],
  className = ''
}) => {
  const [formData, setFormData] = useState({
    type: '1:1',
    title: '',
    attendees: '',
    date: new Date().toISOString().split('T')[0],
    time: '14:00',
    duration: '60',
    description: ''
  });
  const [isScheduling, setIsScheduling] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSchedule = async () => {
    if (!formData.title.trim()) {
      setError('Please provide a meeting title');
      return;
    }

    if (!formData.attendees.trim()) {
      setError('Please add at least one attendee');
      return;
    }

    try {
      setIsScheduling(true);
      setError('');
      
      const meetingData = {
        type: formData.type,
        title: formData.title.trim(),
        attendees: formData.attendees.split(',').map(a => a.trim()).filter(Boolean),
        date: formData.date,
        time: formData.time,
        duration: parseInt(formData.duration) || 60,
        description: formData.description.trim()
      };

      await onSchedule(meetingData);
      
      // Reset form and close
      setFormData({
        type: '1:1',
        title: '',
        attendees: '',
        date: new Date().toISOString().split('T')[0],
        time: '14:00',
        duration: '60',
        description: ''
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to schedule meeting. Please try again.');
    } finally {
      setIsScheduling(false);
    }
  };

  const handleClose = () => {
    if (!isScheduling) {
      setError('');
      onClose();
    }
  };

  const getMeetingTypeIcon = () => {
    switch (formData.type) {
      case '1:1':
        return <Users className="w-4 h-4 text-blue-600" />;
      case 'Team Review':
        return <Users className="w-4 h-4 text-green-600" />;
      case 'Client Call':
        return <Users className="w-4 h-4 text-purple-600" />;
      case 'Due Diligence':
        return <Users className="w-4 h-4 text-orange-600" />;
      default:
        return <Calendar className="w-4 h-4" />;
    }
  };

  const getMinDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const formatDateTime = () => {
    if (!formData.date || !formData.time) return '';
    
    const date = new Date(`${formData.date}T${formData.time}`);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Schedule Meeting"
      size="default"
      className={className}
      closeOnOverlayClick={!isScheduling}
    >
      <div className="p-6 space-y-6">
        {/* Meeting Type */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            Meeting Type
          </label>
          <Select
            value={formData.type}
            onChange={(e) => handleInputChange('type', e.target.value)}
            disabled={isScheduling}
          >
            {meetingTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </Select>
        </div>

        {/* Meeting Title */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            Meeting Title *
          </label>
          <Input
            value={formData.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            placeholder="Enter meeting title..."
            disabled={isScheduling}
            className="w-full"
          />
        </div>

        {/* Attendees */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            Attendees *
          </label>
          <Input
            value={formData.attendees}
            onChange={(e) => handleInputChange('attendees', e.target.value)}
            placeholder="Enter email addresses separated by commas..."
            disabled={isScheduling}
            className="w-full"
          />
          <p className="text-xs text-muted-foreground">
            Separate multiple email addresses with commas
          </p>
        </div>

        {/* Date and Time */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">
              Date
            </label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => handleInputChange('date', e.target.value)}
              min={getMinDate()}
              disabled={isScheduling}
              className="w-full"
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">
              Time
            </label>
            <Input
              type="time"
              value={formData.time}
              onChange={(e) => handleInputChange('time', e.target.value)}
              disabled={isScheduling}
              className="w-full"
            />
          </div>
        </div>

        {/* Duration */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            Duration (minutes)
          </label>
          <Select
            value={formData.duration}
            onChange={(e) => handleInputChange('duration', e.target.value)}
            disabled={isScheduling}
          >
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="45">45 minutes</option>
            <option value="60">1 hour</option>
            <option value="90">1.5 hours</option>
            <option value="120">2 hours</option>
          </Select>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            Description (Optional)
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Add meeting agenda or notes..."
            disabled={isScheduling}
            rows={3}
            className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          />
        </div>

        {/* Preview */}
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex items-start gap-3">
            {getMeetingTypeIcon()}
            <div className="flex-1">
              <p className="text-sm font-medium">
                {formData.title || 'Untitled Meeting'}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDateTime()} • {formData.duration} min • {formData.type}
              </p>
              {formData.attendees && (
                <p className="text-xs text-muted-foreground mt-1">
                  {formData.attendees.split(',').length} attendee(s)
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isScheduling}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSchedule}
            disabled={isScheduling || !formData.title.trim() || !formData.attendees.trim()}
            className="flex items-center gap-2"
          >
            {isScheduling ? (
              <>
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                <span>Scheduling...</span>
              </>
            ) : (
              <>
                <Calendar className="w-4 h-4" />
                <span>Schedule Meeting</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ScheduleMeetingModal;
